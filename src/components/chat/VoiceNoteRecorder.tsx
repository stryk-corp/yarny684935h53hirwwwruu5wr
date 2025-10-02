'use client';
import { useState, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Mic, StopCircle, Send, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface VoiceNoteRecorderProps {
  onSend: (audioUrl: string, duration: number) => void;
}

export function VoiceNoteRecorder({ onSend }: VoiceNoteRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [duration, setDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        chunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop()); // Stop the microphone access
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setDuration(0);
      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error("Error starting recording:", error);
      toast({
        variant: "destructive",
        title: "Microphone Access Denied",
        description: "Please enable microphone permissions in your browser.",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if(timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleSend = () => {
    if (audioBlob) {
      const audioUrl = URL.createObjectURL(audioBlob);
      onSend(audioUrl, duration);
      reset();
    }
  };

  const reset = () => {
    setAudioBlob(null);
    setDuration(0);
    setIsRecording(false);
    if(timerRef.current) clearInterval(timerRef.current);
  };
  
  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current?.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (audioBlob) {
    return (
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={reset}>
          <Trash2 className="h-5 w-5" />
        </Button>
        <audio src={URL.createObjectURL(audioBlob)} controls className="flex-1" />
        <span className="text-sm text-muted-foreground">{formatTime(duration)}</span>
        <Button size="icon" onClick={handleSend}>
          <Send className="h-5 w-5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-4 p-4">
      <div className="flex flex-col items-center gap-2">
        {isRecording ? (
          <Button variant="destructive" size="icon" className="h-16 w-16 rounded-full" onClick={stopRecording}>
            <StopCircle className="h-8 w-8" />
          </Button>
        ) : (
          <Button variant="ghost" size="icon" className="h-16 w-16 rounded-full" onClick={startRecording}>
            <Mic className="h-8 w-8" />
          </Button>
        )}
        <p className="text-sm text-muted-foreground">{isRecording ? `Recording... ${formatTime(duration)}` : 'Tap to record'}</p>
      </div>
    </div>
  );
}
