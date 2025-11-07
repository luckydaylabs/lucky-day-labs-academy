import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHMSActions, useHMSStore } from '@100mslive/react-sdk';
import { selectIsConnectedToRoom, selectDominantSpeaker, selectPeers, selectIsLocalAudioEnabled, selectIsLocalVideoEnabled } from '@100mslive/react-sdk';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { VideoOff } from 'lucide-react';
import GlassButton from '@/components/GlassButton';
import GlassSurface from '@/components/GlassSurface';
import ConferenceLayout from '@/features/livestream/components/ConferenceLayout';
import ControlBar from '@/features/livestream/components/ControlBar';
import ChatPanel from '@/features/livestream/components/ChatPanel';
import ParticipantsSidebar from '@/features/livestream/components/ParticipantsSidebar';
import { useChat } from '@/features/livestream/hooks/useChat';
import { useLivestreamStore } from '@/store/useLivestreamStore';
import { toast } from 'sonner';

export default function Livestream() {
  const navigate = useNavigate();
  const { user, userRole } = useAuth();
  const hmsActions = useHMSActions();
  const isConnected = useHMSStore(selectIsConnectedToRoom);
  const dominantSpeaker = useHMSStore(selectDominantSpeaker);
  const peers = useHMSStore(selectPeers);
  const isLocalAudioEnabled = useHMSStore(selectIsLocalAudioEnabled);
  const isLocalVideoEnabled = useHMSStore(selectIsLocalVideoEnabled);
  const { unreadCount } = useChat();
  const { 
    setConnected, 
    setActiveSpeaker, 
    setInstructorPeer, 
    reset,
    userAudioPreference,
    userVideoPreference,
    setUserAudioPreference,
    setUserVideoPreference,
    setSidebarPiPMode,
  } = useLivestreamStore();
  
  const [isJoining, setIsJoining] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false);
  const [userName, setUserName] = useState('');
  const [previewVideoRef, setPreviewVideoRef] = useState<HTMLVideoElement | null>(null);
  const [previewAudioStream, setPreviewAudioStream] = useState<MediaStream | null>(null);
  // Use persisted preferences from store - NEVER reset these to true
  const [isPreviewAudioEnabled, setIsPreviewAudioEnabled] = useState(userAudioPreference);
  const [isPreviewVideoEnabled, setIsPreviewVideoEnabled] = useState(userVideoPreference);
  
  // PHASE 2 FIX: Track stream creation to prevent race conditions
  const isCreatingVideoStreamRef = useRef(false);
  const isCreatingAudioStreamRef = useRef(false);
  
  // CRITICAL FIX: Track current audio stream in ref for proper cleanup
  const previewAudioStreamRef = useRef<MediaStream | null>(null);
  
  // Refs to track current connection state for cleanup
  const isConnectedRef = useRef(isConnected);
  const isLocalAudioEnabledRef = useRef(isLocalAudioEnabled);
  const isLocalVideoEnabledRef = useRef(isLocalVideoEnabled);

  // Update refs when values change
  useEffect(() => {
    isConnectedRef.current = isConnected;
    isLocalAudioEnabledRef.current = isLocalAudioEnabled;
    isLocalVideoEnabledRef.current = isLocalVideoEnabled;
  }, [isConnected, isLocalAudioEnabled, isLocalVideoEnabled]);

  // Update global state when connection changes
  useEffect(() => {
    setConnected(isConnected);
  }, [isConnected, setConnected]);

  // Track active speaker
  useEffect(() => {
    if (dominantSpeaker) {
      setActiveSpeaker(dominantSpeaker);
    }
  }, [dominantSpeaker, setActiveSpeaker]);

  // Track instructor peer
  useEffect(() => {
    const instructor = peers.find(p => p.roleName?.toLowerCase() === 'instructor');
    if (instructor) {
      setInstructorPeer(instructor);
    }
  }, [peers, setInstructorPeer]);

  // PHASE 1 FIX + SIDEBAR PIP: Cleanup on navigation away while connected
  useEffect(() => {
    return () => {
      // Use refs to get current values at unmount time
      if (isConnectedRef.current) {
        console.log('🚪 Unmounting while connected - entering sidebar PiP mode');
        
        // Save current live session state to preferences
        const currentAudio = isLocalAudioEnabledRef.current;
        const currentVideo = isLocalVideoEnabledRef.current;
        
        setUserAudioPreference(currentAudio);
        setUserVideoPreference(currentVideo);
        
        console.log('💾 Saved preferences and entering sidebar PiP mode:', { audio: currentAudio, video: currentVideo });
        
        // Enter sidebar PiP mode instead of disconnecting
        setSidebarPiPMode(true);
        
        // Show notification
        toast.info('Livestream moved to sidebar', {
          description: 'You can continue the session from the sidebar'
        });
        
        // NOTE: We do NOT call hmsActions.leave() or reset() here
        // The connection stays active for sidebar PiP
      } else {
        // PREVIEW MODE: Navigating away from preview - stop all streams and reset states
        console.log('🚪 Unmounting from preview mode - stopping all streams');
        console.log('🔍 DIAGNOSTIC - Stream states before cleanup:', {
          hasVideoStream: !!previewVideoRef?.srcObject,
          hasAudioStreamInRef: !!previewAudioStreamRef.current,
          hasAudioStreamInState: !!previewAudioStream,
        });
        
        // Stop video stream
        if (previewVideoRef?.srcObject) {
          const stream = previewVideoRef.srcObject as MediaStream;
          const videoTracks = stream.getTracks();
          console.log('🎥 Video tracks to stop:', videoTracks.length);
          videoTracks.forEach((track, idx) => {
            console.log(`🎥 Stopping video track ${idx}:`, { id: track.id, readyState: track.readyState, enabled: track.enabled });
            track.stop();
            console.log(`🎥 Video track ${idx} after stop:`, { readyState: track.readyState });
          });
          previewVideoRef.srcObject = null;
        }
        
        // CRITICAL: Stop audio stream from ALL possible references
        const audioStreamsToStop: MediaStream[] = [];
        
        if (previewAudioStreamRef.current) {
          console.log('🎤 Found audio stream in ref');
          audioStreamsToStop.push(previewAudioStreamRef.current);
        }
        
        if (previewAudioStream && previewAudioStream !== previewAudioStreamRef.current) {
          console.log('🎤 Found DIFFERENT audio stream in state');
          audioStreamsToStop.push(previewAudioStream);
        }
        
        console.log(`🎤 Total audio streams to stop: ${audioStreamsToStop.length}`);
        
        audioStreamsToStop.forEach((stream, streamIdx) => {
          const tracks = stream.getTracks();
          console.log(`🎤 Stream ${streamIdx} has ${tracks.length} tracks`);
          tracks.forEach((track, trackIdx) => {
            console.log(`🎤 Stopping stream ${streamIdx} track ${trackIdx}:`, { 
              id: track.id, 
              readyState: track.readyState, 
              enabled: track.enabled,
              label: track.label 
            });
            track.stop();
            console.log(`🎤 Stream ${streamIdx} track ${trackIdx} after stop:`, { 
              readyState: track.readyState 
            });
          });
        });
        
        // Clear all references
        previewAudioStreamRef.current = null;
        if (previewAudioStream) {
          setPreviewAudioStream(null);
        }
        
        // Reset preview states and preferences to disabled
        setIsPreviewAudioEnabled(false);
        setIsPreviewVideoEnabled(false);
        setUserAudioPreference(false);
        setUserVideoPreference(false);
        console.log('💾 Reset camera/mic preferences to disabled on preview exit');
        console.log('✅ Cleanup complete - all streams should be stopped');
      }
    };
  }, []); // Empty deps - only runs on unmount, uses refs for current values

  // Disable sidebar PiP when returning to live course page
  useEffect(() => {
    if (isConnected && useLivestreamStore.getState().isSidebarPiPMode) {
      console.log('📺 Returning to main livestream window - disabling sidebar PiP');
      setSidebarPiPMode(false);
      toast.success('Returned to main livestream window');
    }
  }, [isConnected, setSidebarPiPMode]);

  // Get camera preview before joining (only if camera should be on)
  useEffect(() => {
    // PHASE 2 FIX: Check if already creating stream to prevent race condition
    if (!isConnected && previewVideoRef && isPreviewVideoEnabled && !previewVideoRef.srcObject && !isCreatingVideoStreamRef.current) {
      console.log('🎥 Creating initial video stream');
      isCreatingVideoStreamRef.current = true;
      
      navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: false 
      })
        .then(stream => {
          if (previewVideoRef && !previewVideoRef.srcObject) {
            previewVideoRef.srcObject = stream;
            console.log('🎥 Video stream attached to preview');
          } else {
            // If srcObject already exists, stop the new stream
            stream.getTracks().forEach(track => track.stop());
          }
          isCreatingVideoStreamRef.current = false;
        })
        .catch(err => {
          console.error('Error accessing camera:', err);
          toast.error('Unable to access camera');
          // CRITICAL FIX: Update preferences on error
          setIsPreviewVideoEnabled(false);
          setUserVideoPreference(false);
          isCreatingVideoStreamRef.current = false;
        });
    }
    
    // CRITICAL FIX: Cleanup on unmount regardless of connection state
    return () => {
      if (previewVideoRef?.srcObject) {
        const stream = previewVideoRef.srcObject as MediaStream;
        stream.getTracks().forEach(track => {
          track.stop();
          console.log('🎥 Cleanup: stopped video track on unmount');
        });
        previewVideoRef.srcObject = null;
      }
    };
  }, [isConnected, previewVideoRef, isPreviewVideoEnabled]);

  // DIAGNOSTIC: Log all video/canvas elements when in preview mode
  useEffect(() => {
    if (!isConnected) {
      const videos = document.querySelectorAll('video');
      const canvases = document.querySelectorAll('canvas');
      console.log('🔍 DIAGNOSTIC - Preview Screen Elements:');
      console.log('  Video elements:', videos.length);
      videos.forEach((v, i) => {
        const rect = v.getBoundingClientRect();
        console.log(`    Video ${i}:`, {
          width: v.width,
          height: v.height,
          display: v.style.display,
          position: v.style.position,
          visibility: v.style.visibility,
          zIndex: v.style.zIndex,
          rect: { x: rect.x, y: rect.y, w: rect.width, h: rect.height },
          hasStream: !!v.srcObject
        });
      });
      console.log('  Canvas elements:', canvases.length);
      canvases.forEach((c, i) => {
        const rect = c.getBoundingClientRect();
        console.log(`    Canvas ${i}:`, {
          width: c.width,
          height: c.height,
          display: c.style.display,
          position: c.style.position,
          visibility: c.style.visibility,
          zIndex: c.style.zIndex,
          rect: { x: rect.x, y: rect.y, w: rect.width, h: rect.height }
        });
      });
    }
  }, [isConnected]);

  // Get audio preview - only create on initial mount if enabled
  useEffect(() => {
    // CRITICAL FIX: Only create stream if enabled AND no stream exists AND not creating
    // This prevents re-creation after intentional stop
    if (!isConnected && isPreviewAudioEnabled && !previewAudioStream && !isCreatingAudioStreamRef.current && !previewAudioStreamRef.current) {
      console.log('🎤 Creating initial audio stream');
      isCreatingAudioStreamRef.current = true;
      
      navigator.mediaDevices.getUserMedia({ audio: true, video: false })
        .then(stream => {
          // Double-check that audio is still supposed to be enabled
          if (isPreviewAudioEnabled) {
            setPreviewAudioStream(stream);
            previewAudioStreamRef.current = stream;
            console.log('🎤 Audio stream created and stored in ref');
          } else {
            // User disabled it while we were requesting - stop immediately
            stream.getTracks().forEach(track => track.stop());
            console.log('🎤 Stream created but user disabled mic - stopped immediately');
          }
          isCreatingAudioStreamRef.current = false;
        })
        .catch(err => {
          console.error('Error accessing microphone:', err);
          toast.error('Unable to access microphone');
          // CRITICAL FIX: Update preferences on error
          setIsPreviewAudioEnabled(false);
          setUserAudioPreference(false);
          isCreatingAudioStreamRef.current = false;
        });
    }
    
    // NOTE: Cleanup is handled by the main unmount effect (lines 89-179)
    // to avoid conflicts with navigation cleanup
  }, [isConnected, isPreviewAudioEnabled]);

  // Remove the separate effect that was updating track.enabled
  // (no longer needed since we stop/start tracks now)

  const togglePreviewAudio = () => {
    const newState = !isPreviewAudioEnabled;
    setIsPreviewAudioEnabled(newState);
    // CRITICAL: Persist user preference globally
    setUserAudioPreference(newState);
    
    if (!newState) {
      // Microphone turning OFF - stop ALL references to the stream
      console.log('🎤 Turning microphone OFF...');
      
      // Stop from state
      if (previewAudioStream) {
        console.log('🎤 Stopping tracks from state stream...');
        previewAudioStream.getTracks().forEach(track => {
          console.log('🎤 Track before stop:', { id: track.id, enabled: track.enabled, readyState: track.readyState });
          track.stop();
          console.log('🎤 Track after stop:', { id: track.id, enabled: track.enabled, readyState: track.readyState });
        });
        setPreviewAudioStream(null);
      }
      
      // Stop from ref (ensure complete cleanup)
      if (previewAudioStreamRef.current) {
        console.log('🎤 Stopping tracks from ref stream...');
        previewAudioStreamRef.current.getTracks().forEach(track => {
          console.log('🎤 Ref track before stop:', { id: track.id, enabled: track.enabled, readyState: track.readyState });
          track.stop();
          console.log('🎤 Ref track after stop:', { id: track.id, enabled: track.enabled, readyState: track.readyState });
        });
        previewAudioStreamRef.current = null;
      }
      
      console.log('🎤 Microphone should now be fully released');
      toast.success('Microphone turned off');
    } else {
      // Microphone turning ON - request new stream
      navigator.mediaDevices.getUserMedia({ audio: true, video: false })
        .then(stream => {
          setPreviewAudioStream(stream);
          previewAudioStreamRef.current = stream;
          console.log('🎤 Preview microphone turned ON - new stream created and stored');
          toast.success('Microphone turned on');
        })
        .catch(err => {
          console.error('Error accessing microphone:', err);
          toast.error('Unable to access microphone');
          setIsPreviewAudioEnabled(false);
          setUserAudioPreference(false);
        });
    }
  };

  const togglePreviewVideo = () => {
    const newState = !isPreviewVideoEnabled;
    setIsPreviewVideoEnabled(newState);
    // CRITICAL: Persist user preference globally
    setUserVideoPreference(newState);
    
    if (!newState) {
      // Camera turning OFF - stop the tracks to turn off indicator light
      if (previewVideoRef?.srcObject) {
        const stream = previewVideoRef.srcObject as MediaStream;
        stream.getVideoTracks().forEach(track => {
          track.stop();
        });
        previewVideoRef.srcObject = null;
      }
      toast.success('Camera turned off');
    } else {
      // Camera turning ON - request new stream
      if (previewVideoRef) {
        navigator.mediaDevices.getUserMedia({ video: true, audio: false })
          .then(stream => {
            if (previewVideoRef) {
              previewVideoRef.srcObject = stream;
              console.log('🎥 Preview camera turned ON - new stream created');
              toast.success('Camera turned on');
            }
          })
          .catch(err => {
            console.error('Error accessing camera:', err);
            toast.error('Unable to access camera');
            setIsPreviewVideoEnabled(false);
            setUserVideoPreference(false);
          });
      }
    }
  };

  const handleJoinRoom = async () => {
    if (!user && !userName.trim()) {
      toast.error('Please enter your name to join');
      return;
    }

    setIsJoining(true);
    try {
      // Stop preview streams before joining (HMS will request its own)
      if (previewVideoRef?.srcObject) {
        const stream = previewVideoRef.srcObject as MediaStream;
        stream.getTracks().forEach(track => {
          track.stop();
          console.log('🎥 Stopped preview video before joining');
        });
        previewVideoRef.srcObject = null;
      }
      if (previewAudioStreamRef.current) {
        previewAudioStreamRef.current.getTracks().forEach(track => {
          track.stop();
          console.log('🎤 Stopped preview audio before joining');
        });
        previewAudioStreamRef.current = null;
        setPreviewAudioStream(null);
      }

      const displayName = user?.email || userName.trim();
      const role = userRole === 'instructor' ? 'instructor' : 'student';

      const { data, error } = await supabase.functions.invoke('generate-hms-token', {
        body: { 
          userName: displayName,
          role: role
        }
      });

      if (error) throw error;

      if (!data?.token) {
        throw new Error('No token received');
      }

      await hmsActions.join({
        userName: displayName,
        authToken: data.token,
        settings: {
          isAudioMuted: !isPreviewAudioEnabled,
          isVideoMuted: !isPreviewVideoEnabled,
        },
      });

      console.log('✅ Joined with settings:', { 
        audioMuted: !isPreviewAudioEnabled, 
        videoMuted: !isPreviewVideoEnabled 
      });

      toast.success('Joined livestream successfully!');
    } catch (error) {
      console.error('Error joining room:', error);
      toast.error('Failed to join livestream');
    } finally {
      setIsJoining(false);
    }
  };

  const handleLeaveRoom = async () => {
    // Capture current audio/video state before leaving
    const currentAudioEnabled = isLocalAudioEnabled;
    const currentVideoEnabled = isLocalVideoEnabled;
    
    // CRITICAL: Persist user's live session preferences globally
    setUserAudioPreference(currentAudioEnabled);
    setUserVideoPreference(currentVideoEnabled);
    
    // Leave HMS room (this should cleanup HMS tracks)
    await hmsActions.leave();
    reset();
    setSidebarPiPMode(false);
    setIsChatOpen(false);
    setIsParticipantsOpen(false);
    
    // Update preview state to match what was set during the session
    setIsPreviewAudioEnabled(currentAudioEnabled);
    setIsPreviewVideoEnabled(currentVideoEnabled);
    
    // Clean up any existing preview streams
    if (previewVideoRef?.srcObject) {
      const stream = previewVideoRef.srcObject as MediaStream;
      stream.getTracks().forEach(track => {
        track.stop();
        console.log('🎥 Stopped preview video track on leave');
      });
      previewVideoRef.srcObject = null;
    }
    if (previewAudioStreamRef.current) {
      previewAudioStreamRef.current.getTracks().forEach(track => {
        track.stop();
        console.log('🎤 Stopped preview audio track on leave');
      });
      previewAudioStreamRef.current = null;
      setPreviewAudioStream(null);
    }
    
    console.log('💾 Saved device preferences:', { audio: currentAudioEnabled, video: currentVideoEnabled });
    toast.info('Left the livestream');
  };

  return (
    <>
      <div className="h-[calc(100vh-15px)] w-full overflow-hidden">
        {!isConnected ? (
          // Preview screen - Join interface
          <div className="h-full flex flex-col overflow-hidden pt-16">
            {/* Main content area */}
            <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
              <GlassSurface
                blur="xl"
                opacity="medium"
                border
                rounded="3xl"
                className="max-w-2xl w-full p-8 relative z-[60]"
              >
                <div className="space-y-6">
                  <div className="text-center">
                    <h1 className="text-3xl font-bold text-obsidian mb-2">
                      Live Course
                    </h1>
                    <p className="text-obsidian/70">
                      Check your camera and mic are working before you join.
                    </p>
                  </div>

                  {/* Camera Preview */}
                  <div className="relative aspect-video rounded-2xl overflow-hidden glass-morphism neo-blur border border-white/20">
                    <video
                      ref={setPreviewVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                      style={{ transform: 'scaleX(-1)' }}
                    />
                    {!isPreviewVideoEnabled && (
                      <div className="absolute inset-0 bg-obsidian/90 flex items-center justify-center">
                        <div className="text-center">
                          <VideoOff className="w-12 h-12 text-white/50 mx-auto mb-3" />
                          <p className="text-white/70 text-sm">Camera is off</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {!user && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-obsidian/90 text-left block">
                        Your Name
                      </label>
                      <input
                        type="text"
                        placeholder="Enter your name"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg glass-morphism neo-blur border border-white/20 text-obsidian placeholder-obsidian/40 focus:outline-none focus:ring-2 focus:ring-primary/50"
                        disabled={isJoining}
                      />
                    </div>
                  )}

                  <GlassButton
                    variant="prominent"
                    onClick={handleJoinRoom}
                    disabled={isJoining}
                    className="w-full"
                  >
                    {isJoining ? 'Joining...' : 'Join Class'}
                  </GlassButton>
                </div>
              </GlassSurface>
            </div>

            {/* Preview Control Bar - positioned at bottom like live mode */}
            <div className="flex-shrink-0">
              <ControlBar
                isPreview
                previewAudioEnabled={isPreviewAudioEnabled}
                previewVideoEnabled={isPreviewVideoEnabled}
                onTogglePreviewAudio={togglePreviewAudio}
                onTogglePreviewVideo={togglePreviewVideo}
              />
            </div>
          </div>
        ) : (
          // Connected - Full conference interface
          <div className="h-full flex flex-col overflow-hidden pt-16">
            <ConferenceLayout
              onLeave={handleLeaveRoom}
              onToggleChat={() => {
                console.log('💬 onToggleChat called in Livestream');
                setIsChatOpen(!isChatOpen);
              }}
              onToggleParticipants={() => {
                console.log('👥 onToggleParticipants called in Livestream');
                setIsParticipantsOpen(!isParticipantsOpen);
              }}
              chatUnreadCount={unreadCount}
            />

            {/* Chat Panel */}
            <ChatPanel
              isOpen={isChatOpen}
              onClose={() => setIsChatOpen(false)}
            />

            {/* Participants Sidebar */}
            <ParticipantsSidebar
              isOpen={isParticipantsOpen}
              onClose={() => setIsParticipantsOpen(false)}
            />
          </div>
        )}
      </div>
    </>
  );
}
