import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { HMSPeer } from '@100mslive/react-sdk';

interface LivestreamState {
  isConnected: boolean;
  isPiPMode: boolean;
  isSidebarPiPMode: boolean;
  activeSpeaker: HMSPeer | null;
  instructorPeer: HMSPeer | null;
  // Persistent device preferences - NEVER auto-enable if user disabled them
  userAudioPreference: boolean;
  userVideoPreference: boolean;
  setConnected: (connected: boolean) => void;
  setPiPMode: (enabled: boolean) => void;
  setSidebarPiPMode: (enabled: boolean) => void;
  setActiveSpeaker: (peer: HMSPeer | null) => void;
  setInstructorPeer: (peer: HMSPeer | null) => void;
  setUserAudioPreference: (enabled: boolean) => void;
  setUserVideoPreference: (enabled: boolean) => void;
  reset: () => void;
}

export const useLivestreamStore = create<LivestreamState>()(
  persist(
    (set) => ({
      isConnected: false,
      isPiPMode: false,
      isSidebarPiPMode: false,
      activeSpeaker: null,
      instructorPeer: null,
      // Default to true only on first visit, then respect user choice
      userAudioPreference: true,
      userVideoPreference: true,
      setConnected: (connected) => set({ isConnected: connected }),
      setPiPMode: (enabled) => set({ isPiPMode: enabled }),
      setSidebarPiPMode: (enabled) => set({ isSidebarPiPMode: enabled }),
      setActiveSpeaker: (peer) => set({ activeSpeaker: peer }),
      setInstructorPeer: (peer) => set({ instructorPeer: peer }),
      setUserAudioPreference: (enabled) => {
        console.log('💾 Persisting audio preference:', enabled);
        set({ userAudioPreference: enabled });
      },
      setUserVideoPreference: (enabled) => {
        console.log('💾 Persisting video preference:', enabled);
        set({ userVideoPreference: enabled });
      },
      reset: () => set({ 
        isConnected: false, 
        isPiPMode: false,
        isSidebarPiPMode: false,
        activeSpeaker: null,
        instructorPeer: null,
        // CRITICAL: Do NOT reset user preferences - they persist across sessions
      }),
    }),
    {
      name: 'livestream-preferences',
      // Only persist user preferences, not session state
      partialize: (state) => ({
        userAudioPreference: state.userAudioPreference,
        userVideoPreference: state.userVideoPreference,
      }),
    }
  )
);
