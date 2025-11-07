'use client';

import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ImagePlus, Send } from 'lucide-react';
import { useRef, useState } from 'react';
import { PiiAlertDialog } from './pii-alert-dialog';
import { PiiTextAlertDialog } from './pii-text-alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { redactImage } from '@/ai/flows/redact-image';
import { analyzeAndFlagPii } from '@/ai/flows/analyze-and-flag-pii';

interface ChatInputProps {
  onSendMessage: (text?: string, imageDataUri?: string) => void;
  isLoading: boolean;
}

const MAX_FILE_SIZE_MB = 5;
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export function ChatInput({ onSendMessage, isLoading }: ChatInputProps) {
  const [text, setText] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [isTextPiiModalOpen, setIsTextPiiModalOpen] = useState(false);

  const handleSend = async () => {
    if (isLoading || (!text.trim() && !imageDataUrl)) return;

    if (text.trim() && !imageDataUrl) {
      // Create a dummy image for text analysis as the flow requires an image
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 100;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'black';
        ctx.font = '16px Arial';
        ctx.fillText(text, 10, 50);
      }
      const dummyImageDataUri = canvas.toDataURL();
      try {
        const piiResult = await analyzeAndFlagPii({ imageDataUri: dummyImageDataUri });
        if (piiResult.containsPii) {
          setIsTextPiiModalOpen(true);
          return;
        }
      } catch (error) {
        console.error('Text PII analysis failed:', error);
        // Fail open, send original text
      }
    }
    
    // If there's an image, the PiiAlertDialog will be triggered on its own.
    // If no text PII, or if there is an image, send directly.
    onSendMessage(text.trim(), imageDataUrl ?? undefined);
    setText('');
    setImageDataUrl(null);
  };
  
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      toast({
        variant: 'destructive',
        title: 'File too large',
        description: `Please select an image smaller than ${MAX_FILE_SIZE_MB}MB.`,
      });
      return;
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      toast({
        variant: 'destructive',
        title: 'Invalid file type',
        description: 'Please select a JPEG, PNG, GIF, or WebP image.',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setImageDataUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    event.target.value = '';
  };

  const handleConfirmImageSend = async (redactionsToApply: string[]) => {
    if (!imageDataUrl) return;

    let finalImageDataUri = imageDataUrl;
    if (redactionsToApply.length > 0) {
      try {
        const result = await redactImage({ imageDataUri: imageDataUrl, redactions: redactionsToApply });
        finalImageDataUri = result.redactedImageDataUri;
      } catch (error) {
        console.error('Image redaction failed:', error);
        toast({
          variant: 'destructive',
          title: 'Redaction Failed',
          description: 'Could not redact the image. Sending the original instead.',
        });
      }
    }
    
    onSendMessage(text.trim(), finalImageDataUri);
    setText('');
    setImageDataUrl(null);
  };

  const handleConfirmTextSend = (redactedText: string) => {
    onSendMessage(redactedText, imageDataUrl ?? undefined);
    setText('');
    setImageDataUrl(null);
    setIsTextPiiModalOpen(false);
  };

  return (
    <>
      <div className="p-4 border-t bg-background rounded-b-xl">
        <div className="relative">
          <Textarea
            placeholder="Type your message or upload an image..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            className="pr-24 min-h-[48px] resize-none bg-input"
            disabled={isLoading}
          />
          <div className="absolute top-1/2 right-3 -translate-y-1/2 flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              aria-label="Upload image"
            >
              <ImagePlus className="h-5 w-5 text-muted-foreground hover:text-accent-foreground" />
            </Button>
            <Button
              size="icon"
              onClick={handleSend}
              disabled={isLoading || (!text.trim() && !imageDataUrl)}
              aria-label="Send message"
              className="bg-accent hover:bg-accent/90"
            >
              <Send className="h-5 w-5 text-accent-foreground" />
            </Button>
          </div>
        </div>
      </div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept={ALLOWED_FILE_TYPES.join(',')}
      />
      {imageDataUrl && (
        <PiiAlertDialog
          imageDataUrl={imageDataUrl}
          onConfirm={handleConfirmImageSend}
          onCancel={() => setImageDataUrl(null)}
        />
      )}
       {isTextPiiModalOpen && (
        <PiiTextAlertDialog
          originalText={text}
          onConfirm={handleConfirmTextSend}
          onCancel={() => setIsTextPiiModalOpen(false)}
        />
      )}
    </>
  );
}
