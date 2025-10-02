import { useState, useRef } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Send, Paperclip, Mic } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { VoiceNoteRecorder } from "./VoiceNoteRecorder";
import type { Message } from "@/types";

interface MessageInputProps {
  onSendMessage: (message: Omit<Message, 'id' | 'senderId' | 'timestamp'>) => void;
}

export function MessageInput({ onSendMessage }: MessageInputProps) {
  const [text, setText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSendMessage = (message: Omit<Message, 'id' | 'senderId' | 'timestamp'>) => {
    if (message.type === 'text' && !message.text?.trim()) return;
    onSendMessage(message);
    setText("");
  };
  
  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage({ type: 'text', text });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleTextSubmit(e as unknown as React.FormEvent);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        const fileUrl = loadEvent.target?.result as string;
        let fileType: Message['type'] = 'document';
        if (file.type.startsWith('image/')) fileType = 'image';
        if (file.type.startsWith('video/')) fileType = 'video';
        
        handleSendMessage({
          type: fileType,
          file: {
            url: fileUrl,
            name: file.name,
            size: file.size,
          }
        });
      };
      reader.readAsDataURL(file);
    }
    // Reset file input
    if(fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSendVoiceNote = (audioUrl: string, duration: number) => {
    handleSendMessage({
      type: 'audio',
      file: {
        url: audioUrl,
        name: `Voice note - ${new Date().toLocaleString()}`,
        size: 0, // Size is not easily available for blobs
      },
      audioMeta: {
        duration
      }
    });
  };

  return (
    <div className="p-4 border-t border-border bg-card">
      <form onSubmit={handleTextSubmit} className="flex items-center gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button type="button" variant="ghost" size="icon">
              <Paperclip className="h-5 w-5" />
              <span className="sr-only">Attach file</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-2">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" id="file-upload" />
            <label htmlFor="file-upload" className="cursor-pointer">
              <Button asChild variant="ghost">
                <div>
                  Attach file
                </div>
              </Button>
            </label>
          </PopoverContent>
        </Popover>

        <Textarea
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          className="min-h-[40px] resize-none"
        />

        {text.trim() ? (
          <Button type="submit" size="icon">
            <Send className="h-5 w-5" />
            <span className="sr-only">Send</span>
          </Button>
        ) : (
          <Popover>
            <PopoverTrigger asChild>
              <Button type="button" variant="ghost" size="icon">
                <Mic className="h-5 w-5" />
                <span className="sr-only">Record voice note</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent>
              <VoiceNoteRecorder onSend={handleSendVoiceNote} />
            </PopoverContent>
          </Popover>
        )}
      </form>
    </div>
  );
}
