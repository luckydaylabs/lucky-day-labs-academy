import { useState, useCallback, useEffect } from 'react';
import { useHMSStore, useHMSActions } from '@100mslive/react-sdk';
import { selectHMSMessages, selectLocalPeer } from '@100mslive/react-sdk';
import type { HMSMessage } from '@100mslive/react-sdk';
import { toast } from 'sonner';

export const useChat = () => {
  const hmsActions = useHMSActions();
  const messages = useHMSStore(selectHMSMessages);
  const localPeer = useHMSStore(selectLocalPeer);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const sendMessage = useCallback(
    async (message: string) => {
      if (!message.trim()) return;

      try {
        await hmsActions.sendBroadcastMessage(message);
      } catch (error) {
        console.error('Failed to send message:', error);
        toast.error('Failed to send message');
      }
    },
    [hmsActions]
  );

  const clearChat = useCallback(() => {
    setUnreadCount(0);
  }, []);

  // Track unread messages
  useEffect(() => {
    if (!isOpen && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.senderUserId !== localPeer?.customerUserId) {
        setUnreadCount(prev => prev + 1);
      }
    }
  }, [messages, isOpen, localPeer?.customerUserId]);

  // Clear unread when chat is opened
  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
    }
  }, [isOpen]);

  return {
    messages,
    sendMessage,
    clearChat,
    unreadCount,
    isOpen,
    setIsOpen,
  };
};

export const useChatNotifications = () => {
  const messages = useHMSStore(selectHMSMessages);
  const localPeer = useHMSStore(selectLocalPeer);

  useEffect(() => {
    if (messages.length === 0) return;

    const lastMessage = messages[messages.length - 1];
    
    // Don't show notification for own messages
    if (lastMessage.senderUserId === localPeer?.customerUserId) return;

    // Show toast notification
    toast(lastMessage.senderName || 'Someone', {
      description: lastMessage.message,
      duration: 3000,
    });
  }, [messages, localPeer?.customerUserId]);
};
