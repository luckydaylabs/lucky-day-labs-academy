import { X, Mic, MicOff, Video, VideoOff, Crown, User } from 'lucide-react';
import GlassSurface from '@/components/GlassSurface';
import { useParticipants } from '../hooks/useParticipants';
import { sortPeersByRole, getPeerDisplayName, getInitials } from '../utils/helpers';
import { cn } from '@/lib/utils';

interface ParticipantsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ParticipantsSidebar({ isOpen, onClose }: ParticipantsSidebarProps) {
  const participants = useParticipants();
  const sortedPeers = sortPeersByRole(participants.all);

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-16 bottom-0 w-80 z-40 p-4 pb-28">
      <GlassSurface
        blur="xl"
        opacity="heavy"
        border
        rounded="2xl"
        shadow
        className="h-full flex flex-col"
      >
        {/* Header */}
        <div className="p-4 border-b border-secondary/10">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-obsidian">Participants</h3>
              <p className="text-sm text-obsidian/60">{participants.count} in call</p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-secondary/10 transition-colors text-obsidian/70 hover:text-obsidian"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Participants list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {sortedPeers.map((peer) => {
            const isTeacher = peer.roleName?.toLowerCase().includes('teacher') ||
                            peer.roleName?.toLowerCase().includes('instructor');
            const isLocal = peer.id === participants.local?.id;
            const hasVideo = !!peer.videoTrack;
            const hasAudio = !!peer.audioTrack;

            return (
              <div
                key={peer.id}
                className="glass-morphism neo-blur rounded-lg p-3 border border-secondary/10 hover:border-secondary/20 transition-all duration-200"
              >
                {/* Row 1: Avatar, Role, Mic, Video */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {/* Avatar */}
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold",
                      isTeacher 
                        ? "bg-primary/30 text-primary" 
                        : "bg-secondary/10 text-obsidian/70"
                    )}>
                      {getInitials(peer.name || 'Anonymous')}
                    </div>

                    {/* Role badge */}
                    <div className="flex items-center gap-1">
                      {isTeacher && (
                        <Crown className="w-3.5 h-3.5 text-primary" />
                      )}
                      {peer.roleName && (
                        <span className="text-xs text-obsidian/60 capitalize">
                          {peer.roleName}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Status icons */}
                  <div className="flex items-center gap-1.5">
                    {hasAudio ? (
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center glass-morphism neo-blur">
                        <Mic className="w-3.5 h-3.5 text-green-400" />
                      </div>
                    ) : (
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center glass-morphism neo-blur">
                        <MicOff className="w-3.5 h-3.5 text-red-400" />
                      </div>
                    )}
                    
                    {hasVideo ? (
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center glass-morphism neo-blur">
                        <Video className="w-3.5 h-3.5 text-green-400" />
                      </div>
                    ) : (
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center glass-morphism neo-blur">
                        <VideoOff className="w-3.5 h-3.5 text-red-400" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Row 2: Name */}
                <div className="mb-1">
                  <p className="text-sm font-medium text-obsidian truncate">
                    {getPeerDisplayName(peer)}
                    {isLocal && <span className="text-obsidian/60"> (You)</span>}
                  </p>
                </div>

                {/* Row 3: Email */}
                <div>
                  <p className="text-xs text-obsidian/50 truncate">
                    {peer.name || 'No email available'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Stats footer */}
        <div className="p-4 border-t border-secondary/10">
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="glass-morphism neo-blur rounded-lg p-2">
              <p className="text-xs text-obsidian/60">Teachers</p>
              <p className="text-lg font-semibold text-obsidian">
                {participants.teachers.length}
              </p>
            </div>
            <div className="glass-morphism neo-blur rounded-lg p-2">
              <p className="text-xs text-obsidian/60">Students</p>
              <p className="text-lg font-semibold text-obsidian">
                {participants.students.length}
              </p>
            </div>
          </div>
        </div>
      </GlassSurface>
    </div>
  );
}
