import { useRef, useEffect, useState } from 'react';
import { useHMSActions, useHMSStore, selectVideoTrackByID } from '@100mslive/react-sdk';
import type { HMSPeer } from '@100mslive/react-sdk';
import { User, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';
import GlassSurface from '@/components/GlassSurface';

interface EnhancedVideoTileProps {
  peer: HMSPeer;
  isLocal?: boolean;
  isSpotlight?: boolean;
  className?: string;
}

export default function EnhancedVideoTile({ 
  peer, 
  isLocal = false,
  isSpotlight = false,
  className 
}: EnhancedVideoTileProps) {
  const hmsActions = useHMSActions();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  
  // Get the actual video track object to check if it's enabled
  const videoTrack = useHMSStore(selectVideoTrackByID(peer.videoTrack || ''));

  useEffect(() => {
    console.log('🎥 Video attach effect triggered:', {
      hasVideoTrack: !!peer.videoTrack,
      videoTrackEnabled: videoTrack?.enabled,
      videoRef: !!videoRef.current
    });

    // ALWAYS attach video if track exists, regardless of enabled state
    // The video element will show/hide based on hasVideo, but track must be attached
    if (videoRef.current && peer.videoTrack) {
      console.log('✅ Attaching video track to element');
      hmsActions.attachVideo(peer.videoTrack, videoRef.current);
    }

    return () => {
      if (peer.videoTrack && videoRef.current) {
        console.log('🔌 Detaching video track');
        hmsActions.detachVideo(peer.videoTrack, videoRef.current);
      }
    };
  }, [peer.videoTrack, hmsActions]);

  // Check if video track exists AND is enabled (not muted)
  // videoTrack.enabled is false when camera is off even if track exists
  const hasVideo = !!videoTrack && videoTrack.enabled;
  const hasAudio = !!peer.audioTrack;
  const isTeacher = peer.roleName?.toLowerCase().includes('teacher') || 
                    peer.roleName?.toLowerCase().includes('instructor');

  return (
    <div
      className={cn(
        'relative rounded-xl overflow-hidden transition-all duration-300',
        isSpotlight ? 'aspect-video' : 'aspect-video',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <GlassSurface
        blur="lg"
        opacity="medium"
        border
        rounded="xl"
        className="w-full h-full"
      >
        {hasVideo ? (
          <video
            ref={videoRef}
            autoPlay
            muted={isLocal}
            playsInline
            className={cn(
              "w-full h-full object-cover",
              isLocal && "scale-x-[-1]" // Mirror local video
            )}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
            <div className="flex flex-col items-center gap-3">
              {/* Profile Icon Circle */}
              <div className="relative">
                <div className="w-24 h-24 rounded-full glass-morphism neo-blur flex items-center justify-center border-2 border-secondary/30 shadow-lg">
                  <div className="text-3xl font-bold text-obsidian/90">
                    {peer.name?.split(' ').map(n => n.charAt(0).toUpperCase()).join('').slice(0, 2) || '?'}
                  </div>
                </div>
                {/* Small user icon badge */}
                <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary/80 flex items-center justify-center border-2 border-secondary/50">
                  <User className="w-4 h-4 text-secondary" />
                </div>
              </div>
              {/* Name */}
              <span className="text-obsidian/90 font-medium text-lg">
                {peer.name}
              </span>
            </div>
          </div>
        )}

        {/* Overlay - appears on hover or always for spotlight */}
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-200",
            isHovered || isSpotlight ? "opacity-100" : "opacity-0"
          )}
        >
          {/* Top overlay - name and role */}
          <div className="absolute top-0 left-0 right-0 p-3">
            <div className="flex items-center justify-between">
              <GlassSurface
                blur="md"
                opacity="heavy"
                rounded="lg"
                className="px-3 py-1.5"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-obsidian/90">
                    {peer.name} {isLocal && '(You)'}
                  </span>
                  {isTeacher && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/30 text-obsidian/90">
                      Teacher
                    </span>
                  )}
                </div>
              </GlassSurface>

              {/* Audio indicator */}
              <GlassSurface
                blur="md"
                opacity="heavy"
                rounded="lg"
                className="px-2 py-1.5"
              >
                {hasAudio ? (
                  <Volume2 className="w-4 h-4 text-green-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-red-400" />
                )}
              </GlassSurface>
            </div>
          </div>

          {/* Bottom overlay - status indicators */}
          <div className="absolute bottom-0 left-0 right-0 p-3">
            <div className="flex items-center gap-2">
              {!hasAudio && (
                <GlassSurface
                  blur="md"
                  opacity="heavy"
                  rounded="lg"
                  className="px-2 py-1"
                >
                  <div className="flex items-center gap-1.5">
                    <MicOff className="w-3.5 h-3.5 text-red-400" />
                    <span className="text-xs text-obsidian/70">Muted</span>
                  </div>
                </GlassSurface>
              )}
            </div>
          </div>
        </div>

        {/* Active speaker border */}
        {peer.audioTrack && (
          <div className="absolute inset-0 rounded-xl border-2 border-primary/50 pointer-events-none animate-pulse" />
        )}
      </GlassSurface>
    </div>
  );
}
