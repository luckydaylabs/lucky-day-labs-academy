import type { HMSPeer } from '@100mslive/react-sdk';

export const getPeerDisplayName = (peer: HMSPeer | null | undefined): string => {
  if (!peer) return 'Unknown';
  return peer.name || 'Anonymous';
};

export const isPeerTeacher = (peer: HMSPeer | null | undefined): boolean => {
  if (!peer) return false;
  const roleName = peer.roleName?.toLowerCase() || '';
  return roleName.includes('teacher') || roleName.includes('instructor');
};

export const isPeerStudent = (peer: HMSPeer | null | undefined): boolean => {
  if (!peer) return false;
  const roleName = peer.roleName?.toLowerCase() || '';
  return roleName.includes('student');
};

export const formatDuration = (seconds: number): string => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const sortPeersByRole = (peers: HMSPeer[]): HMSPeer[] => {
  return [...peers].sort((a, b) => {
    // Teachers first
    if (isPeerTeacher(a) && !isPeerTeacher(b)) return -1;
    if (!isPeerTeacher(a) && isPeerTeacher(b)) return 1;
    
    // Then by name
    return getPeerDisplayName(a).localeCompare(getPeerDisplayName(b));
  });
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
};
