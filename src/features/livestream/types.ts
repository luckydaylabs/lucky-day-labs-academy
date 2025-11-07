import type { HMSPeer, HMSTrack } from '@100mslive/react-sdk';

export type LayoutMode = 'grid' | 'spotlight' | 'sidebar' | 'focus';

export interface LivestreamConfig {
  roomId: string;
  userName: string;
  role?: string;
  courseId?: string;
  lessonId?: string;
}

export interface ParticipantInfo {
  peer: HMSPeer;
  isTeacher: boolean;
  isLocal: boolean;
  hasVideo: boolean;
  hasAudio: boolean;
  isHandRaised: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  timestamp: Date;
  isLocal: boolean;
}

export interface ReactionEvent {
  emoji: string;
  peerId: string;
  peerName: string;
  timestamp: number;
}

export interface LivestreamStats {
  duration: number;
  participantCount: number;
  messagesCount: number;
  networkQuality: number;
}

export interface TileLayout {
  width: number;
  height: number;
  columns: number;
  rows: number;
  aspectRatio: number;
}

export interface VideoTileProps {
  peer: HMSPeer;
  isLocal?: boolean;
  isSpotlight?: boolean;
  showControls?: boolean;
}

export interface ControlBarProps {
  onLeave: () => void;
}

export interface ChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface ParticipantsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}
