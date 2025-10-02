'use client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Video, VideoOff, PhoneOff, PhoneForwarded } from "lucide-react";
import type { User } from "@/types";
import { UserAvatar } from "./UserAvatar";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { useFirestore, useUser } from "@/firebase";
import { doc, getDoc } from "firebase/firestore";
import { useWebRTC } from "@/hooks/use-webrtc";

interface VideoCallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chatPartner: User;
  callId?: string;
  isReceivingCall?: boolean;
}

export function VideoCallDialog({ open, onOpenChange, chatPartner, callId: initialCallId, isReceivingCall: isReceiving = false }: VideoCallDialogProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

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
    hasCameraPermission
  } = useWebRTC({ localVideoRef, remoteVideoRef, firestore, guestId, chatPartnerId: chatPartner.id, initialCallId });

  useEffect(() => {
    if (open && !initialCallId && !isReceiving) {
      startCall();
    }
  }, [open, startCall, initialCallId, isReceiving]);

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

  const handleToggleCamera = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach(track => track.enabled = !track.enabled);
      setIsCameraOff(!isCameraOff);
    }
  }

  const handleAnswerCall = async () => {
    if (callId) {
      await answerCall();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col p-0">
        <DialogHeader className="p-4 border-b">
          <DialogTitle>Video Call with {chatPartner.name}</DialogTitle>
        </DialogHeader>
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2 p-4 bg-black/50">
          {/* Remote participant video */}
          <div className="relative bg-secondary rounded-lg flex items-center justify-center">
            <video ref={remoteVideoRef} className="w-full h-full object-cover" autoPlay playsInline />
            {!remoteStream && (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <UserAvatar user={chatPartner} className="h-24 w-24" />
                    <p className="mt-2 text-white">Waiting for {chatPartner.name}...</p>
                </div>
            )}
            <span className="absolute bottom-2 left-2 bg-black/50 text-white text-sm px-2 py-1 rounded">{chatPartner.name}</span>
          </div>
          {/* Own video */}
          <div className="relative bg-secondary rounded-lg flex items-center justify-center overflow-hidden">
             <video ref={localVideoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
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

        {isReceiving && !remoteStream && (
          <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-10">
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

        <div className="flex justify-center items-center gap-4 p-4 border-t bg-card">
          <Button variant={isMuted ? 'secondary' : 'ghost'} size="icon" className="rounded-full w-14 h-14" onClick={handleToggleMute} disabled={!localStream}>
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </Button>
          <Button variant={isCameraOff ? 'secondary' : 'ghost'} size="icon" className="rounded-full w-14 h-14" onClick={handleToggleCamera} disabled={!localStream}>
            {isCameraOff ? <VideoOff className="h-6 w-6" /> : <Video className="h-6 w-6" />}
          </Button>
          <Button variant="destructive" size="icon" className="rounded-full w-14 h-14" onClick={handleHangUp}>
            <PhoneOff className="h-6 w-6" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
