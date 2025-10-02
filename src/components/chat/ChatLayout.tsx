'use client';
import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { ChatView } from "./ChatView";
import { useGuestId } from "@/hooks/use-guest-id";
import { mockChats, mockUsers } from "@/lib/mock-data";
import type { Chat } from "@/types";

export function ChatLayout() {
  const guestId = useGuestId();
  const [chats, setChats] = useState<Chat[]>(mockChats);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);

  const handleSelectChat = (chat: Chat) => {
    setSelectedChat(chat);
    // Mark messages as read
    setChats(prevChats => prevChats.map(c => 
      c.id === chat.id ? { ...c, unreadCount: 0 } : c
    ));
  };
  
  const handleSendMessage = (chatId: string, text: string) => {
    if (!guestId) return;

    const newMessage = {
      id: `msg-${Date.now()}`,
      text,
      timestamp: Date.now(),
      senderId: guestId,
    };

    setChats(prevChats =>
      prevChats.map(chat => {
        if (chat.id === chatId) {
          const updatedChat = { ...chat, messages: [...chat.messages, newMessage] };
          if (chat.id === selectedChat?.id) {
            setSelectedChat(updatedChat);
          }
          return updatedChat;
        }
        return chat;
      })
    );
  };

  return (
    <div className="flex h-screen w-full bg-background">
      <div className="w-full max-w-xs xl:w-96 hidden md:block">
        <Sidebar 
          guestId={guestId} 
          chats={chats} 
          selectedChatId={selectedChat?.id ?? null}
          onSelectChat={handleSelectChat}
        />
      </div>
      <main className="flex-1">
        <ChatView 
          chat={selectedChat}
          guestId={guestId}
          users={mockUsers}
          onSendMessage={handleSendMessage}
        />
      </main>
    </div>
  );
}
