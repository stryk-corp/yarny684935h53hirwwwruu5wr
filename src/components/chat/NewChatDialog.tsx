'use client';
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import type { User } from "@/types";
import { UserAvatar } from "./UserAvatar";

interface NewChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  users: User[];
  onNewChat: (user: User) => void;
}

export function NewChatDialog({ open, onOpenChange, users, onNewChat }: NewChatDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const onlineUsers = users.filter(u => u.online);

  const filteredUsers = onlineUsers.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.id.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const handleSelectUser = (user: User) => {
    onNewChat(user);
    onOpenChange(false);
    setSearchTerm("");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Start New Chat</DialogTitle>
          <DialogDescription>
            Search for online users by name or guest ID.
          </DialogDescription>
        </DialogHeader>
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name or guest ID..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)} 
          />
        </div>
        <div className="mt-4 space-y-2 h-64 overflow-y-auto">
            {filteredUsers.length > 0 ? (
                filteredUsers.map(user => (
                    <Button key={user.id} variant="ghost" className="w-full flex justify-start items-center gap-3" onClick={() => handleSelectUser(user)}>
                        <UserAvatar user={user} />
                        <div>
                            <p className="font-semibold">{user.name}</p>
                            <p className="text-xs text-muted-foreground font-mono">{user.id}</p>
                        </div>
                    </Button>
                ))
            ): (
                <p className="text-center text-muted-foreground pt-8">No online users found.</p>
            )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
