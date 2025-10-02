'use client';
import { useState, useRef, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Send, Paperclip, Mic, StopCircle, Trash2 } from "lucide-react";
import type { Message } from "@/types";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface MessageInputProps {
  onSendMessage: (message: Omit<Message, 'id' | 'senderId' | 'timestamp'>) => void;
}

export function MessageInput({ onSendMessage }: MessageInputProps) {
  const [text, setText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  const { toast } = useToast();

  const handleSendMessage = (message: Omit<Message, 'id' | 'senderId' | 'timestamp'>) => {
    if ((message.type === 'text' && !message.text?.trim()) && message.type !== 'audio') return;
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
  
  const handleAttachmentClick = () => {
    fileInputRef.current?.click();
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
    if(fileInputRef.current) fileInputRef.current.value = "";
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        handleSendMessage({
          type: 'audio',
          file: {
            url: audioUrl,
            name: `Voice note - ${new Date().toLocaleString()}`,
            size: audioBlob.size,
          },
          audioMeta: {
            duration: recordingTime
          }
        });
        stream.getTracks().forEach(track => track.stop());
        resetRecording();
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error("Mic access denied:", error);
      toast({
        variant: "destructive",
        title: "Microphone Access Denied",
        description: "Please allow microphone access in your browser settings.",
      });
    }
  };
  
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
  };

  const resetRecording = () => {
    setIsRecording(false);
    setRecordingTime(0);
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    if (mediaRecorderRef.current?.stream) {
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    }
  }, []);

  return (
    <div className="p-4 border-t border-border bg-card">
      <div className="flex items-center gap-2">
        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" id="file-upload" />
        <Button type="button" variant="ghost" size="icon" onClick={handleAttachmentClick}>
          <Paperclip className="h-5 w-5" />
          <span className="sr-only">Attach file</span>
        </Button>
        
        <div className="flex-1 relative">
            {isRecording ? (
                <div className="flex items-center justify-between w-full h-10 px-3 py-2 text-sm rounded-md bg-muted">
                    <div className="flex items-center gap-2">
                        <StopCircle className="h-5 w-5 text-red-500 animate-pulse" />
                        <p className="font-mono text-sm">{formatTime(recordingTime)}</p>
                    </div>
                    <p className="text-sm text-muted-foreground animate-pulse">Recording...</p>
                </div>
            ) : (
                <form onSubmit={handleTextSubmit} className="w-full">
                    <Textarea
                        placeholder="Type a message..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        rows={1}
                        className="min-h-[40px] resize-none pr-12"
                    />
                </form>
            )}
        </div>

        {text.trim() ? (
          <Button type="button" size="icon" onClick={handleTextSubmit}>
            <Send className="h-5 w-5" />
            <span className="sr-only">Send</span>
          </Button>
        ) : (
           isRecording ? (
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" size="icon" onClick={resetRecording}>
                <Trash2 className="h-5 w-5" />
              </Button>
              <Button type="button" size="icon" onClick={stopRecording}>
                <Send className="h-5 w-5" />
              </Button>
            </div>
          ) : (
            <Button type="button" variant="ghost" size="icon" onClick={startRecording}>
              <Mic className="h-5 w-5" />
              <span className="sr-only">Record voice note</span>
            </Button>
          )
        )}
      </div>
    </div>
  );
}
