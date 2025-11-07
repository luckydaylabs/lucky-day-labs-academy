import { useMemo, useRef, useEffect } from 'react';
import type { HMSPeer } from '@100mslive/react-sdk';
import EnhancedVideoTile from './EnhancedVideoTile';
import { useVideoLayout } from '../hooks/useVideoLayout';
import { LAYOUT_CONSTANTS } from '../utils/constants';
import { cn } from '@/lib/utils';

interface VideoGridProps {
  peers: HMSPeer[];
  localPeer: HMSPeer | null;
  containerWidth?: number;
  containerHeight?: number;
  className?: string;
}

export default function VideoGrid({ 
  peers, 
  localPeer,
  containerWidth = 1920,
  containerHeight = 1080,
  className 
}: VideoGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  
  const layout = useVideoLayout(peers, {
    mode: 'grid',
    maxTilesPerPage: LAYOUT_CONSTANTS.MAX_TILES_PER_PAGE,
    containerWidth,
    containerHeight,
  });

  // Reset scroll position to top when peers change
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.scrollTop = 0;
    }
  }, [peers.length]);

  // Sort peers: local first, then teachers, then students
  const sortedPeers = useMemo(() => {
    return [...peers].sort((a, b) => {
      // Local peer first
      if (a.id === localPeer?.id) return -1;
      if (b.id === localPeer?.id) return 1;

      // Teachers next
      const aIsTeacher = a.roleName?.toLowerCase().includes('teacher');
      const bIsTeacher = b.roleName?.toLowerCase().includes('teacher');
      if (aIsTeacher && !bIsTeacher) return -1;
      if (!aIsTeacher && bIsTeacher) return 1;

      // Sort by name
      return (a.name || '').localeCompare(b.name || '');
    });
  }, [peers, localPeer?.id]);

  if (peers.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-secondary/70 text-lg">Waiting for participants...</p>
        </div>
      </div>
    );
  }

  // Single participant - spotlight mode
  if (peers.length === 1) {
    const peer = peers[0];
    return (
      <div className="w-full h-full flex items-center justify-center p-8">
        <div className="max-w-4xl w-full">
          <EnhancedVideoTile
            peer={peer}
            isLocal={peer.id === localPeer?.id}
            isSpotlight
          />
        </div>
      </div>
    );
  }

  // Grid layout for multiple participants
  return (
    <div 
      ref={gridRef}
      className={cn(
        "w-full h-full overflow-auto",
        className
      )}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${layout.columns}, 1fr)`,
        gap: `${LAYOUT_CONSTANTS.TILE_GAP}px`,
        alignContent: 'start',
      }}
    >
      {sortedPeers.map((peer) => (
        <div
          key={peer.id}
          style={{
            aspectRatio: LAYOUT_CONSTANTS.ASPECT_RATIO,
          }}
        >
          <EnhancedVideoTile
            peer={peer}
            isLocal={peer.id === localPeer?.id}
          />
        </div>
      ))}
    </div>
  );
}
