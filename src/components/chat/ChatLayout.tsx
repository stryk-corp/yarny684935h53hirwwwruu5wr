'use client';
import { useState, useEffect } from "react";
import { Sidebar } from "./Sidebar";
import { ChatView } from "./ChatView";
import { useGuestId } from "@/hooks/use-guest-id";
import { generateUsers } from "@/lib/user-generator";
import type { Chat, User } from "@/types";
import { useFirestore } from "@/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { VoiceCallDialog } from "./VoiceCallDialog";

export function ChatLayout() {
  const guestId = useGuestId();
  const [users, setUsers] = useState<User[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  
  const [incomingCall, setIncomingCall] = useState<{ callId: string; callerId: string; calleeId: string } | null>(null);
  const [callChatPartner, setCallChatPartner] = useState<User | null>(null);
  const [isVoicecallOpen, setIsVoiceCallOpen] = useState(false);

  const firestore = useFirestore();

  useEffect(() => {
    const generatedUsers = generateUsers(15);
    setUsers(generatedUsers);
    
    // Simulate finding a chat partner for an incoming call.
    // In a real app, you'd fetch this user's data based on the callerId.
    if (incomingCall) {
      const partner = generatedUsers.find(u => u.id === incomingCall.callerId);
      setCallChatPartner(partner || null);
      if (partner) {
        setIsVoiceCallOpen(true);
      }
    }
  }, [incomingCall]);
  
  useEffect(() => {
    if (!firestore || !guestId) return;

    const callsRef = collection(firestore, 'calls');
    const q = query(callsRef, where('calleeId', '==', guestId), where('status', '==', 'pending'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const callDoc = snapshot.docs[0];
        const callData = callDoc.data();
        setIncomingCall({
          callId: callDoc.id,
          callerId: callData.callerId,
          calleeId: callData.calleeId
        });
      } else {
        setIncomingCall(null);
        setIsVoiceCallOpen(false);
      }
    });

    return () => unsubscribe();

  }, [firestore, guestId]);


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


  const handleCallDialogClose = () => {
    setIsVoiceCallOpen(false);
    setIncomingCall(null);
    setCallChatPartner(null);
  }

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
      {isVoicecallOpen && callChatPartner && incomingCall && (
         <VoiceCallDialog
           open={isVoicecallOpen}
           onOpenChange={handleCallDialogClose}
           chatPartner={callChatPartner}
           callId={incomingCall.callId}
           isReceivingCall={true}
         />
       )}
    </div>
  );
}
