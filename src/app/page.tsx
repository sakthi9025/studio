import { ChatLayout } from '@/components/chat/chat-layout';

export default function Home() {
  return (
    <main className="flex h-screen flex-col items-center justify-center py-4 sm:py-8">
      <ChatLayout />
    </main>
  );
}
