'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import api from '@/services/api-service';

interface NotificationContextType {
  messageCount: number;
  conversationCount: number;
  totalCount: number;
}

const NotificationContext = createContext<NotificationContextType>({
  messageCount: 0,
  conversationCount: 0,
  totalCount: 0,
});

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [messageCount, setMessageCount] = useState(0);
  const [conversationCount, setConversationCount] = useState(0);
  const lastMessageCount = useRef(0);

  const fetchCounts = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setMessageCount(0);
      setConversationCount(0);
      return;
    }

    try {
      const [msgRes, convRes] = await Promise.all([
        api.get('/messages/inbox', token),
        api.get('/conversations', token),
      ]);

      const newMsgCount = (msgRes.messages || []).filter((m: any) => !m.isRead).length;
      const newConvCount = convRes.conversations?.length || 0;

      setMessageCount(newMsgCount);
      setConversationCount(newConvCount);
    } catch {
      // Silently fail
    }
  }, []);

  useEffect(() => {
    fetchCounts();
    const interval = setInterval(fetchCounts, 15000); // 15 seconds (reduced from 2s)
    return () => clearInterval(interval);
  }, [fetchCounts]);

  return (
    <NotificationContext.Provider value={{ 
      messageCount, 
      conversationCount, 
      totalCount: messageCount + conversationCount 
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
