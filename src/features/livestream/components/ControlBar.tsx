import { useState } from 'react';
import { useHMSActions, useHMSStore } from '@100mslive/react-sdk';
import { useLivestreamStore } from '@/store/useLivestreamStore';
import {
  selectIsLocalAudioEnabled,
  selectIsLocalVideoEnabled,
  selectLocalPeer,
} from '@100mslive/react-sdk';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Monitor, 
  MonitorOff,
  MessageSquare,
  Users,
  PhoneOff,
} from 'lucide-react';
import GlassButton from '@/components/GlassButton';
import GlassSurface from '@/components/GlassSurface';
import { toast } from 'sonner';
import { useScreenShare } from '../hooks/useScreenShare';
import { useUiStore } from '@/store/useUiStore';

interface ControlBarProps {
  onLeave?: () => void;
  onToggleChat?: () => void;
  onToggleParticipants?: () => void;
  chatUnreadCount?: number;
  isPreview?: boolean;
  previewAudioEnabled?: boolean;
  previewVideoEnabled?: boolean;
  onTogglePreviewAudio?: () => void;
  onTogglePreviewVideo?: () => void;
}

export default function ControlBar({ 
  onLeave, 
  onToggleChat,
  onToggleParticipants,
  chatUnreadCount = 0,
  isPreview = false,
  previewAudioEnabled = true,
  previewVideoEnabled = true,
  onTogglePreviewAudio,
  onTogglePreviewVideo,
}: ControlBarProps) {
  console.log('🎮 ControlBar rendered with props:', { 
    hasOnToggleChat: !!onToggleChat, 
    hasOnToggleParticipants: !!onToggleParticipants,
    chatUnreadCount,
    isPreview 
  });
  const hmsActions = useHMSActions();
  const isAudioEnabled = useHMSStore(selectIsLocalAudioEnabled);
  const isVideoEnabled = useHMSStore(selectIsLocalVideoEnabled);
  const localPeer = useHMSStore(selectLocalPeer);
  const { isLocalScreenShared, toggleScreenShare } = useScreenShare();
  const { sidebarCollapsed } = useUiStore();
  const { setUserAudioPreference, setUserVideoPreference } = useLivestreamStore();

  // Use preview state in preview mode, HMS state in live mode
  const audioEnabled = isPreview ? previewAudioEnabled : isAudioEnabled;
  const videoEnabled = isPreview ? previewVideoEnabled : isVideoEnabled;

  const toggleAudio = async () => {
    if (isPreview && onTogglePreviewAudio) {
      onTogglePreviewAudio();
      return;
    }
    
    try {
      const newState = !isAudioEnabled;
      await hmsActions.setLocalAudioEnabled(newState);
      // CRITICAL: Persist user preference globally in live mode too
      setUserAudioPreference(newState);
      console.log(`🎤 Live microphone ${newState ? 'ON' : 'OFF'} - HMS setLocalAudioEnabled called`);
      // HMS handles device management in live mode
      // Note: HMS SDK manages the actual MediaStream and tracks
    } catch (error) {
      console.error('Failed to toggle microphone:', error);
      toast.error('Failed to toggle microphone');
    }
  };

  const toggleVideo = async () => {
    if (isPreview && onTogglePreviewVideo) {
      onTogglePreviewVideo();
      return;
    }
    
    try {
      const newState = !isVideoEnabled;
      await hmsActions.setLocalVideoEnabled(newState);
      // CRITICAL: Persist user preference globally in live mode too
      setUserVideoPreference(newState);
      console.log(`🎥 Live camera ${newState ? 'ON' : 'OFF'} - HMS setLocalVideoEnabled called`);
      // HMS handles device management in live mode
      // Note: HMS SDK manages the actual MediaStream and tracks
    } catch (error) {
      console.error('Failed to toggle camera:', error);
      toast.error('Failed to toggle camera');
    }
  };

  const isTeacher = localPeer?.roleName?.toLowerCase() === 'instructor';

  return (
    <div className="sticky bottom-0 w-full px-4 pt-4 pb-0 pointer-events-none transition-all duration-300 z-50">
      <GlassSurface
        blur="xl"
        opacity="heavy"
        border
        rounded="2xl"
        shadow
        className="p-3 transition-all duration-700 hover:p-4 hover:rounded-3xl pointer-events-auto"
          style={{
            transitionTimingFunction: 'cubic-bezier(0.175, 0.885, 0.32, 2.2)'
          }}
        >
          <div className="flex items-center justify-between gap-4">
            {/* Left section - Leave call (only in live mode) */}
            {!isPreview && onLeave && (
              <button
                onClick={onLeave}
                className="px-6 h-12 rounded-xl flex items-center justify-center gap-2 transition-all duration-700 hover:scale-105 bg-red-500/80 text-obsidian font-medium shadow-lg hover:shadow-xl cursor-pointer pointer-events-auto"
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.175, 0.885, 0.32, 2.2)'
                }}
              >
                <PhoneOff className="w-5 h-5" />
                <span>Leave</span>
              </button>
            )}

            {/* Center section - Main controls */}
            <div className="flex items-center gap-3 mx-auto">
              <button
                onClick={toggleAudio}
                className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-700 hover:scale-110 cursor-pointer pointer-events-auto",
                  "glass-morphism neo-blur border border-secondary/20",
                  audioEnabled 
                    ? "text-obsidian" 
                    : "bg-red-500/80 text-obsidian"
                )}
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.175, 0.885, 0.32, 2.2)'
                }}
              >
                {audioEnabled ? (
                  <Mic className="w-5 h-5" />
                ) : (
                  <MicOff className="w-5 h-5" />
                )}
              </button>

              <button
                onClick={toggleVideo}
                className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-700 hover:scale-110 cursor-pointer pointer-events-auto",
                  "glass-morphism neo-blur border border-secondary/20",
                  videoEnabled 
                    ? "text-obsidian" 
                    : "bg-red-500/80 text-obsidian"
                )}
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.175, 0.885, 0.32, 2.2)'
                }}
              >
                {videoEnabled ? (
                  <Video className="w-5 h-5" />
                ) : (
                  <VideoOff className="w-5 h-5" />
                )}
              </button>

              {!isPreview && isTeacher && (
                <button
                  onClick={toggleScreenShare}
                  className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-700 hover:scale-110 cursor-pointer pointer-events-auto",
                    "glass-morphism neo-blur border border-secondary/20",
                    isLocalScreenShared
                      ? "bg-primary/80 text-obsidian"
                      : "text-obsidian"
                  )}
                  style={{
                    transitionTimingFunction: 'cubic-bezier(0.175, 0.885, 0.32, 2.2)'
                  }}
                >
                  {isLocalScreenShared ? (
                    <Monitor className="w-5 h-5" />
                  ) : (
                    <MonitorOff className="w-5 h-5" />
                  )}
                </button>
              )}
            </div>

            {/* Right section - Additional controls (only in live mode) */}
            {!isPreview && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  console.log('Chat button clicked');
                  onToggleChat();
                }}
                className="relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-700 hover:scale-110 glass-morphism neo-blur border border-secondary/20 text-obsidian cursor-pointer pointer-events-auto z-10"
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.175, 0.885, 0.32, 2.2)'
                }}
              >
                <MessageSquare className="w-5 h-5" />
                {chatUnreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-obsidian text-xs flex items-center justify-center font-bold">
                    {chatUnreadCount > 9 ? '9+' : chatUnreadCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  console.log('Participants button clicked');
                  onToggleParticipants();
                }}
                className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-700 hover:scale-110 glass-morphism neo-blur border border-secondary/20 text-obsidian cursor-pointer pointer-events-auto z-10"
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.175, 0.885, 0.32, 2.2)'
                }}
              >
                <Users className="w-5 h-5" />
              </button>
            </div>
            )}
          </div>
        </GlassSurface>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
