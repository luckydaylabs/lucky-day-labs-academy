import { useRef, useEffect } from 'react';
import { useHMSActions } from '@100mslive/react-sdk';
import type { HMSPeer } from '@100mslive/react-sdk';
import { User } from 'lucide-react';

interface VideoTileProps {
  peer: HMSPeer;
}

export default function VideoTile({ peer }: VideoTileProps) {
  const hmsActions = useHMSActions();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && peer.videoTrack) {
      hmsActions.attachVideo(peer.videoTrack, videoRef.current);
    }

    return () => {
      if (peer.videoTrack) {
        hmsActions.detachVideo(peer.videoTrack, videoRef.current!);
      }
    };
  }, [peer.videoTrack, hmsActions]);

  return (
    <div className="relative glass-morphism neo-blur rounded-xl overflow-hidden aspect-video">
      {peer.videoTrack ? (
        <video
          ref={videoRef}
          autoPlay
          muted={peer.isLocal}
          playsInline
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
          <User className="w-16 h-16 text-secondary/50" />
        </div>
      )}
      
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
        <div className="glass-morphism px-3 py-1.5 rounded-lg">
          <span className="text-sm font-medium text-secondary/90">
            {peer.name} {peer.isLocal && '(You)'}
          </span>
        </div>
        
        {!peer.audioTrack && (
          <div className="glass-morphism px-2 py-1 rounded-lg">
            <span className="text-xs text-secondary/70">Muted</span>
          </div>
        )}
      </div>
    </div>
  );
}
