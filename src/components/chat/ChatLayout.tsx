'use client';
import { useState, useEffect } from "react";
import { Sidebar } from "./Sidebar";
import { ChatView } from "./ChatView";
import { useGuestId } from "@/hooks/use-guest-id";
import { generateUsers } from "@/lib/user-generator";
import type { Chat, User, Message } from "@/types";

export function ChatLayout() {
  const guestId = useGuestId();
  const [users, setUsers] = useState<User[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  
  useEffect(() => {
    const generatedUsers = generateUsers(15);
    setUsers(generatedUsers);
  }, []);

  const handleSelectChat = (chat: Chat) => {
    setSelectedChat(chat);
    // Mark messages as read
    setChats(prevChats => prevChats.map(c => 
      c.id === chat.id ? { ...c, unreadCount: 0 } : c
    ));
  };
  
  const handleSendMessage = (chatId: string, message: Omit<Message, 'id' | 'senderId' | 'timestamp'>) => {
    if (!guestId) return;

    const newMessage: Message = {
      ...message,
      id: `msg-${Date.now()}`,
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
  
  const handleNewChat = (user: User) => {
    if (!guestId) return;

    const existingChat = chats.find(c => c.type === 'private' && c.participants.some(p => p.id === user.id));
    if (existingChat) {
      setSelectedChat(existingChat);
      return;
    }

    const newChat: Chat = {
      id: `chat-${Date.now()}`,
      type: 'private',
      name: user.name,
      participants: [user],
      messages: [],
      avatarUrl: user.avatarUrl,
      unreadCount: 0,
    };
    setChats(prev => [newChat, ...prev]);
    setSelectedChat(newChat);
  };

  return (
    <div className="flex h-screen w-full bg-background">
      <div className="w-full max-w-xs xl:w-96 hidden md:block">
        <Sidebar 
          guestId={guestId} 
          chats={chats} 
          users={users}
          selectedChatId={selectedChat?.id ?? null}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
        />
      </div>
      <main className="flex-1">
        <ChatView 
          chat={selectedChat}
          guestId={guestId}
          users={users}
          onSendMessage={handleSendMessage}
        />
      </main>
    </div>
  );
}
