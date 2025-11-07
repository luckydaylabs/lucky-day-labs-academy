import { useRef, useEffect, useState } from 'react';
import { useHMSStore, useHMSActions } from '@100mslive/react-sdk';
import { selectPeers, selectLocalPeer } from '@100mslive/react-sdk';
import VideoGrid from './VideoGrid';
import ControlBar from './ControlBar';
import { useScreenShare } from '../hooks/useScreenShare';
import EnhancedVideoTile from './EnhancedVideoTile';
import GlassSurface from '@/components/GlassSurface';
import { Monitor } from 'lucide-react';

interface ConferenceLayoutProps {
  onLeave: () => void;
  onToggleChat: () => void;
  onToggleParticipants: () => void;
  chatUnreadCount?: number;
}

export default function ConferenceLayout({
  onLeave,
  onToggleChat,
  onToggleParticipants,
  chatUnreadCount,
}: ConferenceLayoutProps) {
  const hmsActions = useHMSActions();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const screenShareVideoRef = useRef<HTMLVideoElement>(null);
  const [containerDimensions, setContainerDimensions] = useState({ width: 1920, height: 1080 });
  const [screenShareDimensions, setScreenShareDimensions] = useState({ width: 1920, height: 1080 });
  
  const peers = useHMSStore(selectPeers);
  const localPeer = useHMSStore(selectLocalPeer);
  const { isSomeoneScreenSharing, screenSharingPeer, screenShareTrack } = useScreenShare();

  // Attach screen share track and track dimensions
  useEffect(() => {
    console.log('🖥️ Screen share effect:', {
      hasTrack: !!screenShareTrack,
      hasVideoRef: !!screenShareVideoRef.current,
      trackId: screenShareTrack?.id
    });

    if (screenShareVideoRef.current && screenShareTrack) {
      console.log('✅ Attaching screen share track');
      hmsActions.attachVideo(screenShareTrack.id, screenShareVideoRef.current);

      // Track video dimensions when metadata loads
      const videoElement = screenShareVideoRef.current;
      const handleLoadedMetadata = () => {
        const { videoWidth, videoHeight } = videoElement;
        console.log('📐 Screen share dimensions:', { videoWidth, videoHeight });
        setScreenShareDimensions({ width: videoWidth, height: videoHeight });
      };

      videoElement.addEventListener('loadedmetadata', handleLoadedMetadata);
      
      // Also check if metadata is already loaded
      if (videoElement.videoWidth && videoElement.videoHeight) {
        handleLoadedMetadata();
      }

      return () => {
        videoElement.removeEventListener('loadedmetadata', handleLoadedMetadata);
        if (screenShareTrack) {
          console.log('🔌 Detaching screen share track');
          hmsActions.detachVideo(screenShareTrack.id, videoElement);
        }
      };
    }
  }, [screenShareTrack, hmsActions]);

  // Track container dimensions with ResizeObserver
  useEffect(() => {
    if (!gridContainerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setContainerDimensions({ width, height });
      }
    });

    resizeObserver.observe(gridContainerRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Reset sidebar scroll to top when peers change
  useEffect(() => {
    if (sidebarRef.current) {
      sidebarRef.current.scrollTop = 0;
    }
  }, [peers.length]);

  // Screen share layout - top screen share + horizontal participant strip
  if (isSomeoneScreenSharing && screenSharingPeer) {
    const screenShareAspectRatio = screenShareDimensions.width / screenShareDimensions.height;
    
    return (
      <div className="w-full h-full flex flex-col overflow-hidden">
        {/* Main video content area - takes remaining space */}
        <div className="flex-1 flex flex-col gap-3 p-4 pointer-events-none min-h-0 overflow-hidden">
          {/* Main stage - screen share (takes most height) */}
          <div className="flex-[8] flex items-start justify-center pointer-events-auto">
            <GlassSurface
              blur="xl"
              opacity="medium"
              border
              rounded="2xl"
              className="relative w-full max-w-[90%] h-full"
            >
              {screenShareTrack ? (
                <video
                  ref={screenShareVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain rounded-2xl"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="flex flex-col items-center gap-4">
                    <Monitor className="w-16 h-16 text-obsidian/50" />
                    <p className="text-obsidian/70">Screen share loading...</p>
                  </div>
                </div>
              )}
              
              {/* Screen sharer name */}
              <div className="absolute top-4 left-4">
                <GlassSurface blur="md" opacity="heavy" rounded="lg" className="px-3 py-1.5">
                  <p className="text-sm text-obsidian/90 font-medium">
                    {screenSharingPeer.name}'s screen
                  </p>
                </GlassSurface>
              </div>
            </GlassSurface>
          </div>

          {/* Horizontal participant strip (smaller, fixed height) */}
          <div className="h-32 flex gap-3 overflow-x-auto overflow-y-hidden pointer-events-auto px-2">
            {peers.map((peer) => (
              <div key={peer.id} className="w-56 h-full flex-shrink-0">
                <EnhancedVideoTile
                  peer={peer}
                  isLocal={peer.id === localPeer?.id}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Control bar - separate fixed section */}
        <div className="flex-shrink-0">
          <ControlBar
            onLeave={onLeave}
            onToggleChat={onToggleChat}
            onToggleParticipants={onToggleParticipants}
            chatUnreadCount={chatUnreadCount}
          />
        </div>
      </div>
    );
  }

  // Normal grid layout
  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      {/* Main video content area - takes remaining space */}
      <div 
        ref={gridContainerRef}
        className="flex-1 pointer-events-none min-h-0"
      >
        <VideoGrid
          peers={peers}
          localPeer={localPeer}
          containerWidth={containerDimensions.width}
          containerHeight={containerDimensions.height}
          className="pointer-events-auto w-full h-full"
        />
      </div>

      {/* Control bar - separate fixed section */}
      <div className="flex-shrink-0">
        <ControlBar
          onLeave={onLeave}
          onToggleChat={onToggleChat}
          onToggleParticipants={onToggleParticipants}
          chatUnreadCount={chatUnreadCount}
        />
      </div>
    </div>
  );
}
