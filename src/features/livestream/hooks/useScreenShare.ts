import { useHMSStore, useHMSActions } from '@100mslive/react-sdk';
import {
  selectIsSomeoneScreenSharing,
  selectPeerScreenSharing,
  selectScreenShareByPeerID,
  selectIsLocalScreenShared,
} from '@100mslive/react-sdk';
import { useCallback } from 'react';
import { toast } from 'sonner';

export const useScreenShare = () => {
  const hmsActions = useHMSActions();
  const isSomeoneScreenSharing = useHMSStore(selectIsSomeoneScreenSharing);
  const screenSharingPeer = useHMSStore(selectPeerScreenSharing);
  const isLocalScreenShared = useHMSStore(selectIsLocalScreenShared);
  const screenShareTrack = useHMSStore(
    selectScreenShareByPeerID(screenSharingPeer?.id)
  );

  const toggleScreenShare = useCallback(async () => {
    try {
      if (isLocalScreenShared) {
        await hmsActions.setScreenShareEnabled(false);
        toast.success('Screen sharing stopped');
      } else {
        await hmsActions.setScreenShareEnabled(true);
        toast.success('Screen sharing started');
      }
    } catch (error) {
      console.error('Screen share error:', error);
      toast.error(
        isLocalScreenShared
          ? 'Failed to stop screen sharing'
          : 'Failed to start screen sharing'
      );
    }
  }, [hmsActions, isLocalScreenShared]);

  return {
    isSomeoneScreenSharing,
    screenSharingPeer,
    isLocalScreenShared,
    screenShareTrack,
    toggleScreenShare,
  };
};
