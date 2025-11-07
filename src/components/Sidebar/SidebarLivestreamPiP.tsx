import { useEffect, useRef } from 'react';
import { useHMSActions, useHMSStore } from '@100mslive/react-sdk';
import { 
  selectPeers, 
  selectIsLocalAudioEnabled, 
  selectIsLocalVideoEnabled 
} from '@100mslive/react-sdk';
import { useLivestreamStore } from '@/store/useLivestreamStore';
import { X, Mic, MicOff, Video, VideoOff, User } from 'lucide-react';
import { toast } from 'sonner';

export default function SidebarLivestreamPiP() {
  const hmsActions = useHMSActions();
  const peers = useHMSStore(selectPeers);
  const isLocalAudioEnabled = useHMSStore(selectIsLocalAudioEnabled);
  const isLocalVideoEnabled = useHMSStore(selectIsLocalVideoEnabled);
  const { 
    isSidebarPiPMode, 
    setSidebarPiPMode, 
    activeSpeaker, 
    instructorPeer,
    setConnected,
    reset,
    setUserAudioPreference,
    setUserVideoPreference,
  } = useLivestreamStore();
  const videoRef = useRef<HTMLVideoElement>(null);

  // Determine which peer to show (active speaker or instructor)
  const displayPeer = activeSpeaker || instructorPeer || peers[0];

  // Attach video track to video element
  useEffect(() => {
    if (videoRef.current && displayPeer?.videoTrack) {
      hmsActions.attachVideo(displayPeer.videoTrack, videoRef.current);
    }

    return () => {
      // Only detach if video ref still exists
      if (videoRef.current && displayPeer?.videoTrack) {
        hmsActions.detachVideo(displayPeer.videoTrack, videoRef.current);
      }
    };
  }, [displayPeer?.videoTrack, hmsActions]);

  const handleClose = async () => {
    console.log('🚪 Closing sidebar PiP and disconnecting from livestream');
    
    // Save preferences before disconnecting
    setUserAudioPreference(isLocalAudioEnabled);
    setUserVideoPreference(isLocalVideoEnabled);
    
    // Disconnect from HMS
    await hmsActions.leave();
    setSidebarPiPMode(false);
    setConnected(false);
    reset();
    
    toast.info('Left the livestream');
  };

  const toggleAudio = async () => {
    try {
      const newState = !isLocalAudioEnabled;
      await hmsActions.setLocalAudioEnabled(newState);
      setUserAudioPreference(newState);
      console.log(`🎤 Sidebar PiP: Microphone ${newState ? 'ON' : 'OFF'}`);
    } catch (error) {
      console.error('Failed to toggle microphone:', error);
      toast.error('Failed to toggle microphone');
    }
  };

  const toggleVideo = async () => {
    try {
      const newState = !isLocalVideoEnabled;
      await hmsActions.setLocalVideoEnabled(newState);
      setUserVideoPreference(newState);
      console.log(`🎥 Sidebar PiP: Camera ${newState ? 'ON' : 'OFF'}`);
    } catch (error) {
      console.error('Failed to toggle camera:', error);
      toast.error('Failed to toggle camera');
    }
  };

  if (!isSidebarPiPMode) {
    return null;
  }

  return (
    <div className="relative w-full aspect-video rounded-xl overflow-hidden glass-morphism neo-blur border border-secondary/20 shadow-lg group">
      {/* Close button */}
      <button
        onClick={handleClose}
        className="absolute top-2 right-2 z-10 w-6 h-6 rounded-full bg-red-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        title="Leave livestream"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Video feed */}
      {displayPeer?.videoTrack ? (
        <video
          ref={videoRef}
          autoPlay
          muted={displayPeer.isLocal}
          playsInline
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
          <User className="w-12 h-12 text-secondary/50" />
        </div>
      )}

      {/* Control buttons */}
      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-center gap-2">
        <button
          onClick={toggleAudio}
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all glass-morphism neo-blur border border-secondary/20 ${
            isLocalAudioEnabled 
              ? "text-obsidian" 
              : "bg-red-500/80 text-white"
          }`}
          title={isLocalAudioEnabled ? "Mute" : "Unmute"}
        >
          {isLocalAudioEnabled ? (
            <Mic className="w-4 h-4" />
          ) : (
            <MicOff className="w-4 h-4" />
          )}
        </button>

        <button
          onClick={toggleVideo}
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all glass-morphism neo-blur border border-secondary/20 ${
            isLocalVideoEnabled 
              ? "text-obsidian" 
              : "bg-red-500/80 text-white"
          }`}
          title={isLocalVideoEnabled ? "Turn off camera" : "Turn on camera"}
        >
          {isLocalVideoEnabled ? (
            <Video className="w-4 h-4" />
          ) : (
            <VideoOff className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
}
