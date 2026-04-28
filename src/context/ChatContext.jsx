import React, { createContext, useState, useContext, useCallback } from 'react';
import { runQuery } from '../services/api';

const ChatContext = createContext();

export function ChatProvider({ children }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = useCallback(async (query, threadId = 'default') => {
    const q = (query || input).trim();
    if (!q || loading) return;
    
    setInput('');
    setLoading(true);
    setMessages(prev => [...prev, { role: 'user', content: q }]);

    try {
      const res = await runQuery(q, threadId);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: res.data.answer,
        steps: res.data.reasoning_steps,
        sources: res.data.sources,
        action_cards: res.data.action_cards,
        blocked: res.data.blocked,
      }]);
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ Error: ${e.response?.data?.detail || 'Failed to connect to backend.'}`,
        steps: [], sources: [], action_cards: [],
      }]);
    } finally {
      setLoading(false);
    }
  }, [input, loading]);

  const value = {
    messages,
    setMessages,
    input,
    setInput,
    loading,
    sendMessage
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
