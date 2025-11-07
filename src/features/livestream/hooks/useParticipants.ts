import { useHMSStore } from '@100mslive/react-sdk';
import {
  selectPeers,
  selectLocalPeer,
  selectPeerScreenSharing,
  selectDominantSpeaker,
} from '@100mslive/react-sdk';
import { useMemo } from 'react';

export const useParticipants = () => {
  const peers = useHMSStore(selectPeers);
  const localPeer = useHMSStore(selectLocalPeer);
  const screenSharingPeer = useHMSStore(selectPeerScreenSharing);
  const dominantSpeaker = useHMSStore(selectDominantSpeaker);

  const participants = useMemo(() => {
    return {
      all: peers,
      local: localPeer,
      remote: peers.filter(p => p.id !== localPeer?.id),
      teachers: peers.filter(p => 
        p.roleName?.toLowerCase() === 'instructor'
      ),
      students: peers.filter(p => 
        p.roleName?.toLowerCase().includes('student')
      ),
      withVideo: peers.filter(p => p.videoTrack),
      withAudio: peers.filter(p => p.audioTrack),
      screenSharing: screenSharingPeer,
      activeSpeaker: dominantSpeaker,
      count: peers.length,
    };
  }, [peers, localPeer, screenSharingPeer, dominantSpeaker]);

  return participants;
};

export const useHandRaisedPeers = () => {
  const peers = useHMSStore(selectPeers);
  
  return useMemo(() => {
    return peers.filter(peer => {
      try {
        const metadata = peer.metadata ? JSON.parse(peer.metadata) : {};
        return metadata.isHandRaised === true;
      } catch {
        return false;
      }
    });
  }, [peers]);
};

export const useParticipantByRole = (roleName: string) => {
  const peers = useHMSStore(selectPeers);
  
  return useMemo(() => {
    return peers.filter(p => 
      p.roleName?.toLowerCase() === roleName.toLowerCase()
    );
  }, [peers, roleName]);
};
