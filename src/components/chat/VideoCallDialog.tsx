'use client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, PhoneOff, PhoneForwarded } from "lucide-react";
import type { User } from "@/types";
import { UserAvatar } from "./UserAvatar";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { useFirestore, useUser } from "@/firebase";
import { doc, getDoc } from "firebase/firestore";
import { useWebRTC } from "@/hooks/use-webrtc";

interface VoiceCallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chatPartner: User;
  callId?: string;
  isReceivingCall?: boolean;
}

export function VoiceCallDialog({ open, onOpenChange, chatPartner, callId: initialCallId, isReceivingCall: isReceiving = false }: VoiceCallDialogProps) {
  const [isMuted, setIsMuted] = useState(false);
  
  const remoteAudioRef = useRef<HTMLAudioElement>(null);

  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const guestId = user?.uid;

  const {
    startCall,
    answerCall,
    hangUp,
    localStream,
    remoteStream,
    isHangingUp,
    callId,
    hasMicPermission
  } = useWebRTC({ remoteAudioRef, firestore, guestId, chatPartnerId: chatPartner.id, initialCallId });

  useEffect(() => {
    if (open && !initialCallId && !isReceiving) {
      startCall();
    }
  }, [open, startCall, initialCallId, isReceiving]);
  
  useEffect(() => {
    if (remoteStream && remoteAudioRef.current) {
        remoteAudioRef.current.srcObject = remoteStream;
        remoteAudioRef.current.play().catch(e => console.error("Error playing remote audio:", e));
    }
  }, [remoteStream]);


  const handleHangUp = () => {
    hangUp();
    onOpenChange(false);
  };
  
  const handleToggleMute = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => track.enabled = !track.enabled);
      setIsMuted(!isMuted);
    }
  }

  const handleAnswerCall = async () => {
    if (callId) {
      await answerCall();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md h-auto flex flex-col p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle>Voice Call with {chatPartner.name}</DialogTitle>
        </DialogHeader>
        <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 bg-black/50">
            <UserAvatar user={chatPartner} className="h-32 w-32" />
            <p className="text-white text-xl font-semibold">{ isReceiving && !remoteStream ? `Incoming call from ${chatPartner.name}` : (remoteStream ? 'Connected' : `Calling ${chatPartner.name}...`) }</p>
            {hasMicPermission === false && (
                <Alert variant="destructive" className="mt-4 w-auto">
                    <AlertTitle>Microphone Access Required</AlertTitle>
                    <AlertDescription>
                    Please allow microphone access.
                    </AlertDescription>
                </Alert>
            )}
             <audio ref={remoteAudioRef} autoPlay playsInline />
        </div>

        {isReceiving && !remoteStream && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10">
            <UserAvatar user={chatPartner} className="h-32 w-32 mb-4" />
            <p className="text-2xl text-white mb-8">Incoming call from {chatPartner.name}</p>
            <div className="flex gap-8">
              <Button variant="destructive" size="lg" className="rounded-full h-16 w-16 p-0" onClick={handleHangUp}>
                <PhoneOff className="h-8 w-8" />
              </Button>
              <Button variant="default" size="lg" className="rounded-full h-16 w-16 p-0 bg-green-500 hover:bg-green-600" onClick={handleAnswerCall}>
                <PhoneForwarded className="h-8 w-8" />
              </Button>
            </div>
          </div>
        )}

        <div className="flex justify-center items-center gap-4 p-6 border-t bg-card">
          <Button variant={isMuted ? 'secondary' : 'ghost'} size="icon" className="rounded-full w-14 h-14" onClick={handleToggleMute} disabled={!localStream}>
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </Button>
          <Button variant="destructive" size="icon" className="rounded-full w-14 h-14" onClick={handleHangUp}>
            <PhoneOff className="h-6 w-6" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
