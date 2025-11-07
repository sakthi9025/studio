'use client';

import type { Message } from '@/lib/types';
import { useState } from 'react';
import { ChatHeader } from './chat-header';
import { ChatMessages } from './chat-messages';
import { ChatInput } from './chat-input';
import { generateResponse } from '@/ai/flows/generate-response';
import { useToast } from '@/hooks/use-toast';

export function ChatLayout() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const addMessage = (message: Omit<Message, 'id' | 'createdAt'>) => {
    const newMessage = {
      ...message,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
    return newMessage;
  };

  const handleSendMessage = async (text?: string, imageDataUri?: string) => {
    if (!text && !imageDataUri) return;

    addMessage({
      role: 'user',
      text: text,
      image: imageDataUri,
    });
    
    setIsLoading(true);

    try {
      const response = await generateResponse({ text, imageDataUri });
      addMessage({
        role: 'assistant',
        text: response.text,
      });
    } catch (error) {
      console.error('Error generating response:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to get a response from the AI. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    toast({
      description: 'Chat history cleared.',
    });
  };

  return (
    <div className="w-full max-w-2xl h-full flex flex-col rounded-xl border shadow-lg bg-card">
      <ChatHeader onClearChat={clearChat} />
      <ChatMessages messages={messages} isLoading={isLoading} />
      <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  );
}
