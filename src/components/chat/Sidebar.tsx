'use client';
import { useState, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChatList } from "./ChatList";
import type { Chat, User } from "@/types";
import { Copy, MessageSquarePlus, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { NewChatDialog } from './NewChatDialog';

interface SidebarProps {
  guestId: string | null;
  chats: Chat[];
  users: User[];
  selectedChatId: string | null;
  onSelectChat: (chat: Chat) => void;
  onNewChat: (user: User) => void;
}

export function Sidebar({ guestId, chats, users, selectedChatId, onSelectChat, onNewChat }: SidebarProps) {
  const { toast } = useToast();
  const [isNewChatDialogOpen, setIsNewChatDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const handleCopyId = () => {
    if (guestId) {
      navigator.clipboard.writeText(guestId);
      toast({
        title: "Copied!",
        description: "Your Guest ID has been copied to the clipboard.",
      });
    }
  };

  const filteredChats = useMemo(() => {
    return chats.filter(chat => 
        chat.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [chats, searchTerm]);

  return (
    <div className="flex flex-col h-full bg-card border-r border-border">
      <div className="p-4 border-b border-border">
        <h2 className="font-headline text-2xl font-bold">Test Chat</h2>
        {guestId && (
          <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
            <span>Your ID:</span>
            <span className="font-mono bg-muted px-2 py-1 rounded">{guestId}</span>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleCopyId}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      <div className="p-4 border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search chats..." 
            className="pl-9" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button className="w-full mt-4" onClick={() => setIsNewChatDialogOpen(true)}>
          <MessageSquarePlus className="mr-2 h-4 w-4" />
          New Chat
        </Button>
      </div>
      
      <ChatList chats={filteredChats} selectedChatId={selectedChatId} onSelectChat={onSelectChat} />
      <NewChatDialog 
        open={isNewChatDialogOpen} 
        onOpenChange={setIsNewChatDialogOpen}
        users={users}
        onNewChat={onNewChat}
      />
    </div>
  );
}
