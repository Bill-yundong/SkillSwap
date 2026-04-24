import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useCallback } from 'react';
import { mockUsers, currentUser } from '../data/mockData';
import type { Message } from '../types';

const pageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4 },
  },
};

interface Conversation {
  id: string;
  user: typeof mockUsers[0];
  lastMessage: Message;
  unreadCount: number;
}

function createInitialConversations(): Conversation[] {
  return mockUsers.slice(0, 4).map((user, index) => ({
    id: `conv-${index}`,
    user,
    lastMessage: {
      id: `msg-${index}`,
      senderId: index % 2 === 0 ? user.id : currentUser.id,
      content: [
        '你好，我对你的英语翻译技能很感兴趣！',
        '请问你什么时候有空可以交换技能？',
        '太好了，我可以教你修图！',
        '周末下午方便吗？',
      ][index % 4],
      timestamp: new Date(Date.now() - index * 3600000 * (index + 1)),
      isRead: index % 2 === 0,
    },
    unreadCount: index % 2 === 0 ? 0 : index + 1,
  }));
}

function getInitialMessages(convId: string, user: typeof mockUsers[0]): Message[] {
  return [
    {
      id: `${convId}-1`,
      senderId: user.id,
      content: '你好！我看到你可以提供英语翻译服务，我正好需要提升商务英语。',
      timestamp: new Date(Date.now() - 86400000),
      isRead: true,
    },
    {
      id: `${convId}-2`,
      senderId: currentUser.id,
      content: `你好！我确实可以提供英语翻译。我看到你会${user.skills[0]?.name || '很多技能'}，我正好也需要学习。`,
      timestamp: new Date(Date.now() - 86400000 + 3600000),
      isRead: true,
    },
    {
      id: `${convId}-3`,
      senderId: user.id,
      content: '太好了！那我们可以交换技能。你看什么时候方便？',
      timestamp: new Date(Date.now() - 43200000),
      isRead: true,
    },
  ];
}

export function MessagePage() {
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const saved = localStorage.getItem('skillswap_conversations');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((conv: Conversation) => ({
          ...conv,
          lastMessage: {
            ...conv.lastMessage,
            timestamp: new Date(conv.lastMessage.timestamp),
          },
        }));
      } catch {
        return createInitialConversations();
      }
    }
    return createInitialConversations();
  });

  const [messagesByConversation, setMessagesByConversation] = useState<Record<string, Message[]>>(() => {
    const saved = localStorage.getItem('skillswap_messages');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const result: Record<string, Message[]> = {};
        for (const [convId, msgs] of Object.entries(parsed)) {
          result[convId] = (msgs as Message[]).map((m) => ({
            ...m,
            timestamp: new Date(m.timestamp),
          }));
        }
        return result;
      } catch {
        return {};
      }
    }
    return {};
  });

  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    localStorage.setItem('skillswap_conversations', JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem('skillswap_messages', JSON.stringify(messagesByConversation));
  }, [messagesByConversation]);

  const selectedConv = conversations.find((c) => c.id === selectedConversation);

  const getMessages = useCallback((convId: string): Message[] => {
    if (messagesByConversation[convId]) {
      return messagesByConversation[convId];
    }
    
    const conv = conversations.find((c) => c.id === convId);
    if (!conv) return [];

    const initial = getInitialMessages(convId, conv.user);
    return [...initial, conv.lastMessage];
  }, [messagesByConversation, conversations]);

  const handleSelectConversation = useCallback((convId: string) => {
    setSelectedConversation(convId);
    
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === convId ? { ...conv, unreadCount: 0 } : conv
      )
    );
  }, []);

  const handleSendMessage = useCallback(() => {
    if (!inputValue.trim() || !selectedConversation) return;

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      content: inputValue,
      timestamp: new Date(),
      isRead: false,
    };

    const currentMessages = getMessages(selectedConversation);
    const updatedMessages = [...currentMessages, newMessage];

    setMessagesByConversation((prev) => ({
      ...prev,
      [selectedConversation]: updatedMessages,
    }));

    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === selectedConversation
          ? { ...conv, lastMessage: newMessage }
          : conv
      )
    );

    setInputValue('');
  }, [inputValue, selectedConversation, getMessages]);

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString();
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-gray-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">消息</h1>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden" style={{ height: 'calc(100vh - 200px)' }}>
          <div className="flex h-full">
            <div className="w-80 border-r border-gray-100 flex flex-col">
              <div className="p-4 border-b border-gray-100">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="搜索对话..."
                    className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  />
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>

              <div className="flex-1 overflow-auto">
                {conversations.map((conv) => (
                  <motion.div
                    key={conv.id}
                    whileHover={{ backgroundColor: 'rgba(249, 250, 251, 1)' }}
                    onClick={() => handleSelectConversation(conv.id)}
                    className={`
                      flex items-center gap-3 p-4 cursor-pointer border-b border-gray-50
                      ${selectedConversation === conv.id ? 'bg-violet-50' : ''}
                    `}
                  >
                    <div className="relative flex-shrink-0">
                      <img
                        src={conv.user.avatar}
                        alt={conv.user.name}
                        className="w-12 h-12 rounded-full"
                      />
                      {conv.user.online && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-gray-900">{conv.user.name}</span>
                        <span className="text-xs text-gray-400">
                          {formatTime(conv.lastMessage.timestamp)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500 truncate">
                          {conv.lastMessage.senderId === currentUser.id ? '你: ' : ''}
                          {conv.lastMessage.content}
                        </p>
                        {conv.unreadCount > 0 && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="flex-shrink-0 w-5 h-5 bg-violet-500 text-white text-xs rounded-full flex items-center justify-center"
                          >
                            {conv.unreadCount}
                          </motion.span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="flex-1 flex flex-col">
              <AnimatePresence mode="wait">
                {selectedConv ? (
                  <motion.div
                    key="chat"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col h-full"
                  >
                    <div className="flex items-center gap-3 p-4 border-b border-gray-100">
                      <img
                        src={selectedConv.user.avatar}
                        alt={selectedConv.user.name}
                        className="w-10 h-10 rounded-full"
                      />
                      <div>
                        <div className="font-semibold text-gray-900">{selectedConv.user.name}</div>
                        <div className="text-xs text-gray-500">
                          {selectedConv.user.online ? (
                            <span className="flex items-center gap-1">
                              <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                              在线
                            </span>
                          ) : (
                            '离线'
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 overflow-auto p-6 space-y-4 bg-gray-50/50">
                      {getMessages(selectedConv.id).map((msg, index) => {
                        const isMe = msg.senderId === currentUser.id;
                        return (
                          <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.02 }}
                            className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className={`flex items-end gap-2 max-w-md ${isMe ? 'flex-row-reverse' : ''}`}>
                              {!isMe && (
                                <img
                                  src={selectedConv.user.avatar}
                                  alt=""
                                  className="w-8 h-8 rounded-full flex-shrink-0"
                                />
                              )}
                              <div
                                className={`
                                  px-4 py-2.5 rounded-2xl
                                  ${isMe
                                    ? 'bg-violet-600 text-white rounded-br-md'
                                    : 'bg-white text-gray-900 rounded-bl-md shadow-sm'
                                  }
                                `}
                              >
                                <p className="text-sm">{msg.content}</p>
                                <p className={`text-xs mt-1 ${isMe ? 'text-violet-200' : 'text-gray-400'}`}>
                                  {formatTime(msg.timestamp)}
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    <div className="p-4 border-t border-gray-100 bg-white">
                      <div className="flex items-center gap-3">
                        <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                          </svg>
                        </button>
                        <div className="flex-1 relative">
                          <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                            placeholder="输入消息..."
                            className="w-full px-4 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                          />
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handleSendMessage}
                          disabled={!inputValue.trim()}
                          className={`
                            p-2.5 rounded-xl transition-colors
                            ${inputValue.trim()
                              ? 'bg-violet-600 text-white hover:bg-violet-700'
                              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            }
                          `}
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                          </svg>
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex-1 flex flex-col items-center justify-center text-gray-500"
                  >
                    <div className="w-24 h-24 mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                      <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                    <p className="text-center">选择一个对话开始聊天</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
