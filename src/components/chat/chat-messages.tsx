'use client';

import type { Message } from '@/lib/types';
import { ChatMessage } from './chat-message';
import { useEffect, useRef } from 'react';
import { Sparkles, Bot } from 'lucide-react';

interface ChatMessagesProps {
  messages: Message[];
  isLoading: boolean;
}

export function ChatMessages({ messages, isLoading }: ChatMessagesProps) {
  const scrollableContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollableContainerRef.current) {
      scrollableContainerRef.current.scrollTop = scrollableContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <div ref={scrollableContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.length === 0 && !isLoading && (
        <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
          <div className="p-4 bg-primary/10 rounded-full mb-4">
            <Sparkles className="h-10 w-10 text-primary" />
          </div>
          <h2 className="text-2xl font-semibold font-headline text-card-foreground">Start a conversation</h2>
          <p className="mt-2 max-w-md">
            Send a message or upload an image to begin your secure chat with our AI assistant.
          </p>
        </div>
      )}
      {messages.map((message) => (
        <ChatMessage key={message.id} message={message} />
      ))}
      {isLoading && (
        <div className="flex items-start space-x-3">
          <div className="p-2 bg-secondary rounded-full">
            <Bot className="h-6 w-6 text-secondary-foreground" />
          </div>
          <div className="pt-2">
            <div className="flex items-center space-x-1">
              <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.3s]"></span>
              <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.15s]"></span>
              <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse"></span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
