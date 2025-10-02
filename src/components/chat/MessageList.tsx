import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Message as MessageType, Chat, User } from "@/types";
import { Message } from "./Message";

interface MessageListProps {
  messages: MessageType[];
  chat: Chat;
  guestId: string | null;
  users: User[];
}

export function MessageList({ messages, chat, guestId, users }: MessageListProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const guestUser: User = { id: 'guest', name: 'You', avatarUrl: 'https://picsum.photos/seed/guest/100/100' };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const allUsers = [...users, guestUser];
  const messagesWithSender = messages.map(msg => ({
      ...msg,
      sender: allUsers.find(u => u.id === msg.senderId)
  }));


  return (
    <ScrollArea className="flex-1" ref={scrollAreaRef}>
      <div className="p-4 space-y-4">
        {messagesWithSender.map((message) => (
          <Message
            key={message.id}
            message={message}
            isSent={message.senderId === guestId}
            isGroup={chat.type === 'group'}
          />
        ))}
         <div ref={messagesEndRef} />
      </div>
    </ScrollArea>
  );
}
