import type { Message } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Bot, User } from 'lucide-react';
import Image from 'next/image';
import { format } from 'date-fns';
import { Button } from '../ui/button';
import { Copy, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const { toast } = useToast();
  const isAssistant = message.role === 'assistant';

  const onCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      description: 'Copied to clipboard.',
    });
  };

  return (
    <div className={cn('flex items-start space-x-3', isAssistant ? '' : 'justify-end')}>
      {isAssistant && (
        <div className="p-2 bg-secondary rounded-full flex-shrink-0">
          <Bot className="h-6 w-6 text-secondary-foreground" />
        </div>
      )}

      <div className={cn('flex flex-col max-w-[80%]', isAssistant ? 'items-start' : 'items-end')}>
        <div className={cn(
          'p-3 rounded-lg relative group shadow-sm',
          isAssistant ? 'bg-secondary text-secondary-foreground' : 'bg-primary text-primary-foreground'
        )}>
          {message.image && (
            <div className="relative mb-2">
              <Image
                src={message.image}
                alt="User uploaded content"
                width={300}
                height={200}
                className="rounded-md object-cover"
              />
              {!isAssistant && (
                 <Button
                    variant="ghost"
                    size="icon"
                    className="absolute bottom-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity bg-background/50 hover:bg-background/75"
                    asChild
                 >
                    <a href={message.image} download={`image-${message.id}.png`}>
                        <Download className="h-4 w-4 text-foreground" />
                    </a>
                 </Button>
              )}
            </div>
          )}
          {message.text && (
            <div className="whitespace-pre-wrap text-sm">{message.text}</div>
          )}
          {isAssistant && message.text && (
            <Button
                variant="ghost"
                size="icon"
                onClick={() => onCopy(message.text!)}
                className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity bg-primary/10 hover:bg-primary/20"
            >
                <Copy className="h-4 w-4 text-primary" />
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {format(message.createdAt, 'h:mm a')}
        </p>
      </div>

      {!isAssistant && (
        <div className="p-2 bg-primary rounded-full flex-shrink-0">
          <User className="h-6 w-6 text-primary-foreground" />
        </div>
      )}
    </div>
  );
}
