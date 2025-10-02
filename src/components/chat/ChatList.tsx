import { ScrollArea } from "@/components/ui/scroll-area";
import type { Chat } from "@/types";
import { cn } from "@/lib/utils";
import { UserAvatar } from "./UserAvatar";
import { format } from "date-fns";

interface ChatListProps {
  chats: Chat[];
  selectedChatId: string | null;
  onSelectChat: (chat: Chat) => void;
}

export function ChatList({ chats, selectedChatId, onSelectChat }: ChatListProps) {
  if (chats.length === 0) {
    return (
        <div className="p-4 text-center text-muted-foreground">
            No chats yet. Start a new conversation!
        </div>
    )
  }
  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col gap-2 p-2">
        {chats.map((chat) => (
          <button
            key={chat.id}
            onClick={() => onSelectChat(chat)}
            className={cn(
              "flex items-center gap-3 p-2 rounded-lg transition-colors w-full text-left",
              selectedChatId === chat.id
                ? "bg-accent text-accent-foreground"
                : "hover:bg-muted/50",
            )}
          >
            <UserAvatar user={{ name: chat.name, avatarUrl: chat.avatarUrl, online: chat.type === 'private' ? chat.participants[0]?.online : false }} />
            <div className="flex-1 overflow-hidden">
              <div className="flex items-center justify-between">
                <p className="font-semibold truncate">{chat.name}</p>
                {chat.messages.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {format(chat.messages[chat.messages.length - 1].timestamp, "HH:mm")}
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground truncate">
                  {chat.messages.length > 0 ? chat.messages[chat.messages.length - 1].text : "No messages yet"}
                </p>
                {chat.unreadCount && chat.unreadCount > 0 ? (
                  <span className="bg-primary text-primary-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {chat.unreadCount}
                  </span>
                ) : null}
              </div>
            </div>
          </button>
        ))}
      </div>
    </ScrollArea>
  );
}
