import { Trash2, ShieldX } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ChatHeaderProps {
  onClearChat: () => void;
}

export function ChatHeader({ onClearChat }: ChatHeaderProps) {
  return (
    <div className="flex items-center justify-between p-4 border-b">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary rounded-full">
            <ShieldX className="h-6 w-6 text-primary-foreground" />
        </div>
        <h1 className="text-xl font-bold font-headline text-card-foreground">PrivacyChat</h1>
      </div>
      <Button variant="ghost" size="icon" onClick={onClearChat} aria-label="Clear chat">
        <Trash2 className="h-5 w-5 text-muted-foreground hover:text-accent-foreground" />
      </Button>
    </div>
  );
}
