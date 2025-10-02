'use client';
import type { Message as MessageType, User } from "@/types";
import { cn } from "@/lib/utils";
import { UserAvatar } from "./UserAvatar";
import { format } from "date-fns";
import Image from "next/image";
import { FileText, Download, Mic } from "lucide-react";

interface MessageProps {
  message: MessageType;
  isSent: boolean;
  isGroup: boolean;
}

const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

const formatSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}


const MessageContent = ({ message }: { message: MessageType }) => {
  switch (message.type) {
    case 'text':
      return <p className="text-sm whitespace-pre-wrap">{message.text}</p>;
    case 'image':
      return message.file ? (
        <Image src={message.file.url} alt={message.file.name || 'Image'} width={300} height={200} className="rounded-md object-cover" />
      ) : null;
    case 'video':
      return message.file ? (
        <video src={message.file.url} controls className="w-full max-w-sm rounded-md" />
      ) : null;
    case 'audio':
      return message.file ? (
        <div className="flex items-center gap-2 p-2 rounded-lg w-64">
            <Mic className="h-5 w-5 text-white/80" />
            <audio controls src={message.file.url} className="w-full h-8" />
            {message.audioMeta && <span className="text-xs text-white/70 self-end">{formatDuration(message.audioMeta.duration)}</span>}
        </div>
      ) : null;
    case 'document':
      return message.file ? (
        <a href={message.file.url} download={message.file.name} className="flex items-center gap-3 bg-white/5 p-3 rounded-lg hover:bg-white/10 transition-colors w-72">
            <FileText className="h-8 w-8 flex-shrink-0" />
            <div className="flex-1 overflow-hidden">
                <p className="font-semibold truncate">{message.file.name}</p>
                <p className="text-xs text-white/70">{formatSize(message.file.size)}</p>
            </div>
            <Download className="h-5 w-5 flex-shrink-0"/>
        </a>
      ) : null;
    default:
      return null;
  }
}

export function Message({ message, isSent, isGroup }: MessageProps) {
  const contentOnly = ['image', 'video'].includes(message.type);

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
          "max-w-xs md:max-w-md lg:max-w-lg rounded-lg flex flex-col animate-in fade-in-0 slide-in-from-bottom-2 duration-300",
          { "p-2.5": !contentOnly },
          { "bg-transparent": message.type === 'audio' },
          {
            "bg-primary text-primary-foreground": isSent && message.type !== 'audio',
            "bg-secondary": !isSent && message.type !== 'audio',
          },
          {
            "bg-primary": isSent && message.type === 'audio',
            "bg-secondary": !isSent && message.type === 'audio',
          }
        )}
      >
        {!isSent && isGroup && message.sender && !contentOnly && (
            <p className="text-xs font-bold text-primary mb-1">{message.sender.name}</p>
        )}
        <div className="relative">
          <MessageContent message={message} />
          <p className={cn("text-xs mt-1 self-end float-right clear-both", 
            isSent ? "text-primary-foreground/70" : "text-muted-foreground",
            { "absolute bottom-1 right-2 bg-black/50 text-white rounded px-1 py-0.5": contentOnly }
          )}>
            {format(message.timestamp, "HH:mm")}
          </p>
        </div>
      </div>
    </div>
  );
}
