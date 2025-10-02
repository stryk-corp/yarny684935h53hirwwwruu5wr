import type { Chat, Message, User } from "@/types";
import { ChatHeader } from "./ChatHeader";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { MessageSquare } from "lucide-react";

interface ChatViewProps {
  chat: Chat | null;
  guestId: string | null;
  users: User[];
  onSendMessage: (chatId: string, message: Omit<Message, 'id' | 'senderId' | 'timestamp'>) => void;
}

export function ChatView({ chat, guestId, users, onSendMessage }: ChatViewProps) {
  if (!chat) {
    return (
      <div className="flex flex-col h-full items-center justify-center text-muted-foreground bg-secondary/50">
        <MessageSquare className="h-16 w-16 mb-4" />
        <h2 className="text-2xl font-semibold">Select a chat to start messaging</h2>
        <p>Or create a new chat to connect with friends.</p>
      </div>
    );
  }

  const handleSendMessage = (message: Omit<Message, 'id' | 'senderId' | 'timestamp'>) => {
    onSendMessage(chat.id, message);
  };

  return (
    <div className="flex flex-col h-full">
      <ChatHeader chat={chat} />
      <MessageList messages={chat.messages} chat={chat} guestId={guestId} users={users} />
      <MessageInput onSendMessage={handleSendMessage} />
    </div>
  );
}
