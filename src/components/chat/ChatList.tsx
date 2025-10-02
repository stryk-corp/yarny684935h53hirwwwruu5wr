import { ScrollArea } from "@/components/ui/scroll-area";
import type { Chat } from "@/types";
import { cn } from "@/lib/utils";
import { UserAvatar } from "./UserAvatar";
import { format } from "date-fns";
import { Mic, Image as ImageIcon, Video, File } from 'lucide-react';

interface ChatListProps {
  chats: Chat[];
  selectedChatId: string | null;
  onSelectChat: (chat: Chat) => void;
}

const LastMessagePreview = ({ chat }: { chat: Chat }) => {
  if (chat.messages.length === 0) {
    return <p className="text-sm text-muted-foreground truncate">No messages yet</p>;
  }

  const lastMessage = chat.messages[chat.messages.length - 1];

  switch (lastMessage.type) {
    case 'text':
      return <p className="text-sm text-muted-foreground truncate">{lastMessage.text}</p>;
    case 'image':
      return <div className="flex items-center gap-1 text-sm text-muted-foreground"><ImageIcon className="h-4 w-4" /> Photo</div>;
    case 'video':
      return <div className="flex items-center gap-1 text-sm text-muted-foreground"><Video className="h-4 w-4" /> Video</div>;
    case 'audio':
      return <div className="flex items-center gap-1 text-sm text-muted-foreground"><Mic className="h-4 w-4" /> Voice Note</div>;
    case 'document':
      return <div className="flex items-center gap-1 text-sm text-muted-foreground"><File className="h-4 w-4" /> File</div>;
    default:
      return null;
  }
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
                <LastMessagePreview chat={chat} />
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
