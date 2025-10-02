import type { Message as MessageType, User } from "@/types";
import { cn } from "@/lib/utils";
import { UserAvatar } from "./UserAvatar";
import { format } from "date-fns";

interface MessageProps {
  message: MessageType;
  isSent: boolean;
  isGroup: boolean;
}

export function Message({ message, isSent, isGroup }: MessageProps) {
  return (
    <div
      className={cn("flex items-end gap-2", {
        "justify-end": isSent,
        "justify-start": !isSent,
      })}
    >
      {!isSent && isGroup && (
        <UserAvatar user={message.sender || {}} />
      )}
      <div
        className={cn(
          "max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-lg flex flex-col animate-in fade-in-0 slide-in-from-bottom-2 duration-300",
          {
            "bg-primary text-primary-foreground": isSent,
            "bg-secondary": !isSent,
          }
        )}
      >
        {!isSent && isGroup && message.sender && (
            <p className="text-xs font-bold text-primary mb-1">{message.sender.name}</p>
        )}
        <p className="text-sm whitespace-pre-wrap">{message.text}</p>
        <p className={cn("text-xs mt-1 self-end", isSent ? "text-primary-foreground/70" : "text-muted-foreground")}>
          {format(message.timestamp, "HH:mm")}
        </p>
      </div>
    </div>
  );
}
