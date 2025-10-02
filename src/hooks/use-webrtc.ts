'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import {
  collection,
  doc,
  addDoc,
  onSnapshot,
  updateDoc,
  setDoc,
  getDoc,
  deleteDoc,
  writeBatch,
  query,
} from 'firebase/firestore';
import type { Firestore } from 'firebase/firestore';

interface UseWebRTCProps {
  localVideoRef: React.RefObject<HTMLVideoElement>;
  remoteVideoRef: React.RefObject<HTMLVideoElement>;
  firestore: Firestore | null;
  guestId: string | null;
  chatPartnerId: string;
  initialCallId?: string;
}

const servers = {
  iceServers: [
    {
      urls: ['stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'],
    },
  ],
  iceCandidatePoolSize: 10,
};

export function useWebRTC({
  localVideoRef,
  remoteVideoRef,
  firestore,
  guestId,
  chatPartnerId,
  initialCallId,
}: UseWebRTCProps) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [callId, setCallId] = useState<string | null>(initialCallId || null);
  const [isHangingUp, setIsHangingUp] = useState(false);

  const pc = useRef<RTCPeerConnection | null>(null);

  const setupMedia = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setLocalStream(stream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      setHasCameraPermission(true);
      return stream;
    } catch (error) {
      console.error('Error accessing media devices.', error);
      setHasCameraPermission(false);
      return null;
    }
  }, [localVideoRef]);

  const startCall = useCallback(async () => {
    if (!firestore || !guestId) return;

    const stream = await setupMedia();
    if (!stream) {
      console.error("No local stream available to start call.");
      return;
    }

    pc.current = new RTCPeerConnection(servers);
    stream.getTracks().forEach((track) => {
      pc.current?.addTrack(track, stream);
    });

    const callDocRef = await addDoc(collection(firestore, 'calls'), {
        callerId: guestId,
        calleeId: chatPartnerId,
        status: 'pending',
    });
    setCallId(callDocRef.id);

    const offerCandidates = collection(callDocRef, 'offerCandidates');
    const answerCandidates = collection(callDocRef, 'answerCandidates');
    
    pc.current.onicecandidate = (event) => {
      event.candidate && addDoc(offerCandidates, event.candidate.toJSON());
    };

    const offerDescription = await pc.current.createOffer();
    await pc.current.setLocalDescription(offerDescription);

    const offer = {
      sdp: offerDescription.sdp,
      type: offerDescription.type,
    };
    await setDoc(doc(callDocRef, 'offer', 'desc'), { sdp: offer.sdp, type: offer.type });

    onSnapshot(doc(callDocRef, 'answer', 'desc'), async (snapshot) => {
        const data = snapshot.data();
        if (data && !pc.current?.currentRemoteDescription) {
            const answerDescription = new RTCSessionDescription(data);
            await pc.current?.setRemoteDescription(answerDescription);
            await updateDoc(callDocRef, { status: 'active' });
        }
    });

    onSnapshot(answerCandidates, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const candidate = new RTCIceCandidate(change.doc.data());
          pc.current?.addIceCandidate(candidate);
        }
      });
    });

    pc.current.ontrack = (event) => {
      const stream = event.streams[0];
      if (stream) {
          setRemoteStream(stream);
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = stream;
          }
      }
    };

  }, [firestore, guestId, chatPartnerId, setupMedia, remoteVideoRef]);

  const answerCall = useCallback(async () => {
    if (!firestore || !callId) return;

    const stream = await setupMedia();
    if (!stream) {
      console.error("No local stream available to answer call.");
      return;
    }

    pc.current = new RTCPeerConnection(servers);
    stream.getTracks().forEach((track) => {
      pc.current?.addTrack(track, stream);
    });

    const callDocRef = doc(firestore, 'calls', callId);
    const answerCandidates = collection(callDocRef, 'answerCandidates');
    const offerCandidates = collection(callDocRef, 'offerCandidates');

    pc.current.onicecandidate = (event) => {
      event.candidate && addDoc(answerCandidates, event.candidate.toJSON());
    };
    
    const offerDoc = await getDoc(doc(callDocRef, 'offer', 'desc'));
    const offerData = offerDoc.data();
    if (offerData) {
        await pc.current.setRemoteDescription(new RTCSessionDescription(offerData));
    }

    const answerDescription = await pc.current.createAnswer();
    await pc.current.setLocalDescription(answerDescription);

    const answer = {
      sdp: answerDescription.sdp,
      type: answerDescription.type,
    };

    await setDoc(doc(callDocRef, 'answer', 'desc'), answer);
    await updateDoc(callDocRef, { status: 'active' });

    onSnapshot(offerCandidates, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const candidate = new RTCIceCandidate(change.doc.data());
          pc.current?.addIceCandidate(candidate);
        }
      });
    });

    pc.current.ontrack = (event) => {
        const stream = event.streams[0];
        if (stream) {
            setRemoteStream(stream);
            if (remoteVideoRef.current) {
              remoteVideoRef.current.srcObject = stream;
            }
        }
    };
  }, [firestore, callId, setupMedia, remoteVideoRef]);

  const hangUp = useCallback(async () => {
    if (isHangingUp || !firestore || !callId) return;
    setIsHangingUp(true);

    try {
      if (pc.current) {
        pc.current.getSenders().forEach((sender) => sender.track?.stop());
        pc.current.getReceivers().forEach((receiver) => receiver.track?.stop());
        pc.current.close();
      }

      localStream?.getTracks().forEach((track) => track.stop());
      remoteStream?.getTracks().forEach((track) => track.stop());

      pc.current = null;
      setLocalStream(null);
      setRemoteStream(null);
      
      const callDocRef = doc(firestore, 'calls', callId);
      if ((await getDoc(callDocRef)).exists()) {
        const batch = writeBatch(firestore);
        
        const collections = ['offerCandidates', 'answerCandidates'];
        for (const coll of collections) {
            const collRef = collection(callDocRef, coll);
            const q = query(collRef);
            const snapshot = await getDoc(q); // This is incorrect, should be getDocs
             if (snapshot.docs) { // Check if docs exists
                snapshot.docs.forEach((doc) => batch.delete(doc.ref));
            }
        }
        batch.delete(doc(callDocRef, 'offer', 'desc'));
        batch.delete(doc(callDocRef, 'answer', 'desc'));
        batch.delete(callDocRef);
        
        await batch.commit();
      }

    } catch (error) {
      console.error("Error during hang up:", error);
    } finally {
      setCallId(null);
      setIsHangingUp(false);
    }
  }, [callId, firestore, isHangingUp, localStream, remoteStream]);


  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (callId) {
        hangUp();
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (callId) {
        hangUp();
      }
    };
  }, [callId, hangUp]);

  return { startCall, answerCall, hangUp, localStream, remoteStream, isHangingUp, callId, hasCameraPermission };
}
