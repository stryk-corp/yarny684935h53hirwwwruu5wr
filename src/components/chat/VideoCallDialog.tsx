'use client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Video, VideoOff, PhoneOff } from "lucide-react";
import type { User } from "@/types";
import { UserAvatar } from "./UserAvatar";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

interface VideoCallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chatPartner: User;
}

export function VideoCallDialog({ open, onOpenChange, chatPartner }: VideoCallDialogProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    if (open) {
      getCameraPermission();
    } else {
      // Cleanup when dialog closes
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
      setHasCameraPermission(null);
    }

    return () => {
      // Ensure cleanup happens on unmount as well
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    }
  }, [open, toast]);
  
  const handleToggleMute = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getAudioTracks().forEach(track => track.enabled = !track.enabled);
      setIsMuted(!isMuted);
    }
  }

  const handleToggleCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getVideoTracks().forEach(track => track.enabled = !track.enabled);
      setIsCameraOff(!isCameraOff);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col p-0">
        <DialogHeader className="p-4 border-b">
          <DialogTitle>Video Call with {chatPartner.name}</DialogTitle>
        </DialogHeader>
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2 p-4 bg-black/50">
          {/* Main participant video */}
          <div className="relative bg-secondary rounded-lg flex items-center justify-center">
            <UserAvatar user={chatPartner} className="h-24 w-24" />
            <span className="absolute bottom-2 left-2 bg-black/50 text-white text-sm px-2 py-1 rounded">{chatPartner.name}</span>
          </div>
          {/* Own video */}
          <div className="relative bg-secondary rounded-lg flex items-center justify-center overflow-hidden">
             <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted />
             {hasCameraPermission === false && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-secondary">
                  <VideoOff className="h-16 w-16 text-muted-foreground" />
                    <Alert variant="destructive" className="mt-4 w-auto">
                      <AlertTitle>Camera Access Required</AlertTitle>
                      <AlertDescription>
                        Please allow camera access.
                      </AlertDescription>
                    </Alert>
                </div>
             )}
             <span className="absolute bottom-2 left-2 bg-black/50 text-white text-sm px-2 py-1 rounded">You</span>
          </div>
        </div>
        <div className="flex justify-center items-center gap-4 p-4 border-t bg-card">
          <Button variant={isMuted ? 'secondary' : 'ghost'} size="icon" className="rounded-full w-14 h-14" onClick={handleToggleMute}>
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </Button>
          <Button variant={isCameraOff ? 'secondary' : 'ghost'} size="icon" className="rounded-full w-14 h-14" onClick={handleToggleCamera}>
            {isCameraOff ? <VideoOff className="h-6 w-6" /> : <Video className="h-6 w-6" />}
          </Button>
          <Button variant="destructive" size="icon" className="rounded-full w-14 h-14" onClick={() => onOpenChange(false)}>
            <PhoneOff className="h-6 w-6" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
