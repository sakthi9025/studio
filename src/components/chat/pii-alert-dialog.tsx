'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useEffect, useState } from 'react';
import { analyzeAndFlagPii } from '@/ai/flows/analyze-and-flag-pii';
import { ShieldAlert, Loader2 } from 'lucide-react';
import Image from 'next/image';

interface PiiAlertDialogProps {
  imageDataUrl: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function PiiAlertDialog({ imageDataUrl, onConfirm, onCancel }: PiiAlertDialogProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [piiResult, setPiiResult] = useState<{ containsPii: boolean; piiTypes: string[] } | null>(null);

  useEffect(() => {
    const analyzeImage = async () => {
      try {
        const result = await analyzeAndFlagPii({ imageDataUri: imageDataUrl });
        if (!result.containsPii) {
          onConfirm();
        } else {
          setPiiResult(result);
        }
      } catch (error) {
        console.error('PII analysis failed:', error);
        setPiiResult({ containsPii: true, piiTypes: ['analysis failed'] });
      } finally {
        setIsLoading(false);
      }
    };

    analyzeImage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageDataUrl]);

  const handleClose = (open: boolean) => {
    if (!open) {
      onCancel();
    }
    setIsOpen(open);
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-destructive" />
            PII Detection Scan
          </AlertDialogTitle>
          <AlertDialogDescription>
            For your privacy, we are scanning your image for Personally Identifiable Information (PII) before sending it to the AI.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex flex-col items-center justify-center gap-4 py-4">
            <Image 
                src={imageDataUrl}
                alt="Image for PII scan"
                width={200}
                height={150}
                className="rounded-md object-contain border"
            />

            {isLoading && (
                <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Scanning for PII...</span>
                </div>
            )}
            {!isLoading && piiResult?.containsPii && (
                <div className="text-center text-sm p-3 bg-destructive/10 rounded-md">
                    <p className="font-semibold text-destructive">Warning: Potential PII Detected!</p>
                    <p className="text-muted-foreground mt-1">This image may contain: <span className="font-medium text-destructive">{piiResult.piiTypes.join(', ')}</span>.</p>
                </div>
            )}
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} disabled={isLoading} className="bg-destructive hover:bg-destructive/90">
            {isLoading ? 'Scanning...' : 'Send Anyway'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
