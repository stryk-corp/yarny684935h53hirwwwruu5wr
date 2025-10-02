'use client';
import { Button } from "@/components/ui/button";
import { Users, Phone } from "lucide-react";
import type { Chat } from "@/types";
import { UserAvatar } from "./UserAvatar";

interface ChatHeaderProps {
  chat: Chat;
}

export function ChatHeader({ chat }: ChatHeaderProps) {
  const chatPartner = chat.participants[0];

  return (
    <div className="flex items-center justify-between p-4 border-b border-border">
      <div className="flex items-center gap-3">
        <UserAvatar user={{ name: chat.name, avatarUrl: chat.avatarUrl, online: chat.type === 'private' ? chatPartner?.online : false }} />
        <div>
          <p className="font-semibold">{chat.name}</p>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {chat.type === 'private' ? (
              <>
                <span className={`h-2 w-2 rounded-full ${chatPartner?.online ? 'bg-green-500' : 'bg-gray-400'}`} />
                <span>{chatPartner?.online ? 'Online' : 'Offline'}</span>
              </>
            ) : (
              <>
                <Users className="h-3 w-3" />
                <span>{chat.participants.length + 1} members</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
