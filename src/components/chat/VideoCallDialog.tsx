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
import { useState } from "react";

interface VideoCallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chatPartner: User;
}

export function VideoCallDialog({ open, onOpenChange, chatPartner }: VideoCallDialogProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);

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
          <div className="relative bg-secondary rounded-lg flex items-center justify-center">
            {isCameraOff ? (
              <VideoOff className="h-16 w-16 text-muted-foreground" />
            ) : (
                <p className="text-muted-foreground">Your video here</p>
            )}
             <span className="absolute bottom-2 left-2 bg-black/50 text-white text-sm px-2 py-1 rounded">You</span>
          </div>
        </div>
        <div className="flex justify-center items-center gap-4 p-4 border-t bg-card">
          <Button variant={isMuted ? 'secondary' : 'ghost'} size="icon" className="rounded-full w-14 h-14" onClick={() => setIsMuted(!isMuted)}>
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </Button>
          <Button variant={isCameraOff ? 'secondary' : 'ghost'} size="icon" className="rounded-full w-14 h-14" onClick={() => setIsCameraOff(!isCameraOff)}>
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
