'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Inbox as InboxIcon, Search, Heart, Trash2, Flag, Send,
  ArrowLeft, Lock, MessageSquare, Shield, ChevronRight, Filter
} from 'lucide-react';
import api from '@/services/api-service';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import { toast } from 'react-toastify';
import { useTranslation } from '@/context/LanguageContext';
import ConfirmModal from '@/components/ConfirmModal';

export default function InboxPage() {
  const { t, locale } = useTranslation();
  const [view, setView] = useState<'inbox' | 'sent'>('inbox');
  const [messages, setMessages] = useState<any[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [conversationHistory, setConversationHistory] = useState<any[]>([]);
  const [showDetail, setShowDetail] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'favorites'>('all');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState('');
  const [sending, setSending] = useState(false);
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchMessages = async (isInitial = false) => {
    const token = localStorage.getItem('token');
    if (!token) { router.push('/login'); return; }
    if (isInitial) setLoading(true);
    try {
      const response = view === 'inbox' 
        ? await api.getInbox(token) 
        : await api.getSentMessages(token);
      
      if (response.messages) {
        setMessages(response.messages);
        if (isInitial && response.messages.length > 0 && !selectedMessage) {
          // setSelectedMessage(response.messages[0]);
        }
      } else {
        setError(response.error || t('common.error'));
      }
    } catch (err: any) {
      setError(t('common.error'));
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  const fetchHistory = async (conversationId: string) => {
    const token = localStorage.getItem('token');
    if (!token || !conversationId) return;
    try {
      const response = await api.getConversationHistory(conversationId, token);
      if (response.messages) {
        setConversationHistory(response.messages);
      }
    } catch (err) {
      console.error('Failed to fetch history:', err);
    }
  };

  const selectedRef = useRef(selectedMessage);
  useEffect(() => { selectedRef.current = selectedMessage; }, [selectedMessage]);

  useEffect(() => {
    fetchMessages(true);
    const interval = setInterval(() => {
      fetchMessages(false);
      if (selectedRef.current?.conversationID) {
        fetchHistory(selectedRef.current.conversationID);
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [view, router]);

  const selectedKey = `${selectedMessage?._id || ''}_${selectedMessage?.conversationID || ''}`;
  useEffect(() => {
    if (selectedMessage?.conversationID) {
      fetchHistory(selectedMessage.conversationID);
    } else if (selectedMessage) {
      // No conversation yet — show the original message as the only item
      setConversationHistory([selectedMessage]);
    } else {
      setConversationHistory([]);
    }
  }, [selectedKey]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [conversationHistory]);

  const handleDelete = (id: string) => {
    setMessageToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!messageToDelete) return;
    try {
      const token = localStorage.getItem('token');
      await api.delete(`/messages/${messageToDelete}`, token || '');
      setMessages(prev => prev.filter(m => m._id !== messageToDelete));
      toast.success(t('inbox.toast_deleted'));
      if (selectedMessage?._id === messageToDelete) {
        setSelectedMessage(null);
        setShowDetail(false);
      }
    } catch (err: any) {
      toast.error(t('inbox.toast_delete_failed'));
    } finally {
      setIsDeleteModalOpen(false);
      setMessageToDelete(null);
    }
  };

  const handleToggleFavorite = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await api.patch(`/messages/${id}/favorite`, {}, token || '');
      setMessages(prev => prev.map(m => m._id === id ? { ...m, isFavorite: response.isFavorite } : m));
      if (selectedMessage?._id === id) {
        setSelectedMessage((prev: any) => ({ ...prev, isFavorite: response.isFavorite }));
      }
    } catch (err: any) {
      toast.error(t('inbox.toast_update_failed'));
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyBody.trim() || !selectedMessage) return;
    const token = localStorage.getItem('token');
    setSending(true);
    try {
      const response = await api.replyToMessage(selectedMessage._id, replyBody, token || '');
      if (response.reply) {
        toast.success(t('inbox.toast_reply_sent'));
        
        // If this was the first reply, the backend created a new conversation
        // Update the selectedMessage's conversationID so future replies use it
        const newConvId = response.conversationID || selectedMessage.conversationID;
        if (newConvId && !selectedMessage.conversationID) {
          setSelectedMessage((prev: any) => ({ ...prev, conversationID: newConvId }));
          // Also update in the messages list
          setMessages(prev => prev.map(m => m._id === selectedMessage._id ? { ...m, conversationID: newConvId } : m));
        }
        
        // Append to history instantly for "real conversation" feel
        const newReply = {
          _id: response.reply._id,
          body: replyBody,
          senderID: JSON.parse(localStorage.getItem('user') || '{}')._id,
          createdAt: new Date().toISOString(),
          conversationID: newConvId
        };
        setConversationHistory(prev => [...prev, newReply]);
        
        setReplyBody('');
        fetchMessages(false);
      } else {
        toast.error(response.error || t('inbox.toast_reply_failed'));
      }
    } catch (err: any) {
      toast.error(t('inbox.toast_reply_failed'));
    } finally {
      setSending(false);
    }
  };


  const filteredMessages = messages.filter(msg => {
    const matchesSearch = msg.body?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || msg.isFavorite;
    return matchesSearch && matchesFilter;
  });

  const timeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    const days = Math.floor(hrs / 24);
    return `${days}d`;
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--aura-bg)' }}>
      <Sidebar />
      <MobileNav />
      
      <main className="flex-1 md:ms-[240px] flex h-[calc(100vh-64px)] md:h-screen overflow-hidden">
        {/* ═══ Message List Panel ═══ */}
        <div className={`
          w-full lg:w-[380px] shrink-0 flex flex-col transition-all duration-300
          ${showDetail ? 'hidden lg:flex' : 'flex'}
        `} style={{ background: 'var(--aura-surface)', borderInlineEnd: '1px solid var(--aura-border)' }}>
          
          {/* Header */}
          <div className="p-5" style={{ borderBottom: '1px solid var(--aura-border)' }}>
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-bold tracking-tight" style={{ color: 'var(--aura-text)' }}>{t('inbox.title')}</h1>
              <span className="badge badge-primary">{messages.length}</span>
            </div>
            
            {/* Search */}
            <div className="relative mb-3">
              <Search className="absolute inset-s-3 top-1/2 -translate-y-1/2" size={15} style={{ color: 'var(--aura-text-tertiary)' }} />
              <input 
                type="text"
                placeholder={t('inbox.search_placeholder')}
                className="input-field ps-9 h-9 text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* View Tabs */}
            <div className="flex p-1 rounded-xl mb-3" style={{ background: 'var(--aura-surface-raised)' }}>
              <button 
                onClick={() => setView('inbox')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${view === 'inbox' ? 'shadow-sm' : 'text-(--aura-text-tertiary)'}`}
                style={view === 'inbox' ? { background: 'var(--aura-surface)', color: 'var(--aura-text)' } : {}}
              >
                {t('inbox.tab_inbox')}
              </button>
              <button 
                onClick={() => setView('sent')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${view === 'sent' ? 'shadow-sm' : 'text-(--aura-text-tertiary)'}`}
                style={view === 'sent' ? { background: 'var(--aura-surface)', color: 'var(--aura-text)' } : {}}
              >
                {t('inbox.tab_sent')}
              </button>
            </div>
            
            {/* Filter Tabs */}
            <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'var(--aura-surface-raised)' }}>
              {(['all', 'favorites'] as const).map(f => (
                <button 
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold transition-all ${
                    filter === f 
                      ? 'shadow-sm' 
                      : ''
                  }`}
                  style={filter === f 
                    ? { background: 'var(--aura-surface)', color: 'var(--aura-text)', boxShadow: 'var(--aura-shadow-sm)' }
                    : { color: 'var(--aura-text-tertiary)' }
                  }
                >
                  {f === 'all' ? t('inbox.filter_all') : t('inbox.filter_favorites')}
                </button>
              ))}
            </div>
          </div>

          {/* Message List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-4 space-y-2">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className="p-4 rounded-xl space-y-2">
                    <div className="skeleton h-3 w-20" />
                    <div className="skeleton h-4 w-full" />
                    <div className="skeleton h-3 w-32" />
                  </div>
                ))}
              </div>
            ) : filteredMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-4" style={{ background: 'var(--aura-surface-raised)', color: 'var(--aura-text-tertiary)' }}>
                  <InboxIcon size={24} />
                </div>
                <p className="text-sm font-semibold mb-1" style={{ color: 'var(--aura-text)' }}>{t('inbox.no_messages_title')}</p>
                <p className="text-xs" style={{ color: 'var(--aura-text-tertiary)' }}>{t('inbox.no_messages_desc')}</p>
              </div>
            ) : (
              <div className="p-2 space-y-0.5">
                {filteredMessages.map((msg) => (
                  <button
                    key={msg._id}
                    onClick={() => { 
                      setSelectedMessage(msg); 
                      setShowDetail(true); 
                      if (!msg.isRead) {
                        const token = localStorage.getItem('token');
                        if (token) {
                          api.markMessageAsRead(msg._id, token).then(() => {
                            setMessages(prev => prev.map(m => m._id === msg._id ? { ...m, isRead: true } : m));
                          }).catch(() => {});
                        }
                      }
                    }}
                    className="w-full text-start p-3.5 rounded-xl transition-all group relative"
                    style={selectedMessage?._id === msg._id 
                      ? { background: 'var(--aura-primary-soft)' }
                      : {}
                    }
                    onMouseEnter={(e) => {
                      if (selectedMessage?._id !== msg._id) e.currentTarget.style.background = 'var(--aura-surface-raised)';
                    }}
                    onMouseLeave={(e) => {
                      if (selectedMessage?._id !== msg._id) e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-transform group-hover:scale-105"
                        style={{ 
                          background: 'var(--aura-surface-raised)',
                          color: 'var(--aura-primary)',
                          border: '1px solid var(--aura-border)'
                        }}
                      >
                        <MessageSquare size={18} />
                        {!msg.isRead && view === 'inbox' && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-(--aura-surface) bg-(--aura-danger) shadow-sm animate-pulse" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-xs font-bold truncate" style={{ color: 'var(--aura-text)' }}>
                            {t('inbox.label_anonymous')}
                          </span>
                          <span className="text-[10px] shrink-0 ms-2 opacity-60 font-medium" style={{ color: 'var(--aura-text-tertiary)' }}>
                            {timeAgo(msg.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm truncate mb-1" style={{ color: 'var(--aura-text-secondary)' }}>
                          {(msg.senderID?._id === (typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || '{}')._id : null) || 
                            msg.senderID === (typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || '{}')._id : null)) && (
                            <span className="font-bold text-primary me-1">{t('inbox.label_you')}:</span>
                          )}
                          {msg.body}
                        </p>
                        <div className="flex items-center gap-2">
                          {msg.isFavorite && (
                            <span className="text-[10px] font-medium flex items-center gap-1" style={{ color: 'var(--aura-warning)' }}>
                              <Heart size={10} fill="currentColor" /> {t('inbox.favorited')}
                            </span>
                          )}
                          {!msg.senderID && (
                            <span className="badge badge-primary text-[9px] py-0.5 px-1.5">{t('inbox.anonymous_badge')}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ═══ Message Detail Panel ═══ */}
        <div className={`
          flex-1 flex flex-col transition-all duration-300
          ${showDetail ? 'flex' : 'hidden lg:flex'}
        `} style={{ background: 'var(--aura-bg)' }}>
          {selectedMessage ? (
            <div className="flex flex-col h-full">
              {/* Detail Header */}
              <div className="flex items-center gap-3 p-4" style={{ borderBottom: '1px solid var(--aura-border)' }}>
                <button 
                  onClick={() => setShowDetail(false)}
                  className="lg:hidden p-2 rounded-lg transition-colors"
                  style={{ color: 'var(--aura-text-secondary)' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--aura-surface-raised)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <ArrowLeft size={18} className={locale === 'ar' ? 'rotate-180' : ''} />
                </button>
                <div className="flex-1">
                  <h2 className="text-sm font-semibold" style={{ color: 'var(--aura-text)' }}>
                    {t('inbox.anonymous_msg')}
                  </h2>
                  <p className="text-xs flex items-center gap-1" style={{ color: 'var(--aura-text-tertiary)' }}>
                    <Lock size={10} /> {t('inbox.encrypted')} • {new Date(selectedMessage.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => handleToggleFavorite(selectedMessage._id)}
                    className="p-2 rounded-lg transition-all"
                    style={{ color: selectedMessage.isFavorite ? 'var(--aura-warning)' : 'var(--aura-text-tertiary)' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--aura-surface-raised)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <Heart size={18} fill={selectedMessage.isFavorite ? 'currentColor' : 'none'} />
                  </button>
                  <button onClick={() => handleDelete(selectedMessage._id)}
                    className="p-2 rounded-lg transition-all"
                    style={{ color: 'var(--aura-text-tertiary)' }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--aura-danger-soft)'; e.currentTarget.style.color = 'var(--aura-danger)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--aura-text-tertiary)'; }}
                  >
                    <Trash2 size={18} />
                  </button>
                  <button className="p-2 rounded-lg transition-all"
                    style={{ color: 'var(--aura-text-tertiary)' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--aura-surface-raised)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <Flag size={18} />
                  </button>
                </div>
              </div>

              {/* Message Content */}
              <div className="flex-1 flex items-center justify-center p-6 lg:p-12 overflow-y-auto">
                <motion.div 
                  key={selectedMessage._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="max-w-xl w-full"
                >
                  {/* Sender Badge */}
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-sm font-bold"
                      style={{ 
                        background: 'var(--aura-primary-soft)',
                        color: 'var(--aura-primary)'
                      }}
                    >
                      <Lock size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: 'var(--aura-text)' }}>
                        {t('inbox.anonymous')}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--aura-text-tertiary)' }}>
                        {t('inbox.identity_hidden')}
                      </p>
                    </div>
                  </div>

                  {/* Thread History */}
                  <div 
                    ref={scrollRef}
                    className="space-y-6 mb-8 px-2 overflow-y-auto max-h-[60vh] scrollbar-hide"
                  >
                    {conversationHistory.map((msg, index) => {
                      const user = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || '{}') : null;
                      const isMe = msg.senderID?._id === user?._id || msg.senderID === user?._id;
                      const prevSender = index > 0 ? (conversationHistory[index - 1].senderID?._id || conversationHistory[index - 1].senderID) : null;
                      const currSender = msg.senderID?._id || msg.senderID;
                      const showLabel = index === 0 || prevSender !== currSender;
                      
                      return (
                        <div key={msg._id || index} className={`flex flex-col ${isMe ? 'items-start' : 'items-end'}`}>
                          {showLabel && (
                            <span className="text-[10px] font-bold mb-1 px-2 uppercase tracking-widest opacity-50" style={{ color: 'var(--aura-text)' }}>
                              {isMe ? t('inbox.label_you') : t('inbox.label_anonymous')}
                            </span>
                          )}
                          <div className={`
                            relative max-w-[85%] p-4 rounded-2xl transition-all duration-300
                            ${isMe 
                              ? 'bg-linear-to-br from-primary to-(--aura-primary-bold) text-white rounded-tl-none shadow-lg shadow-(--aura-primary-soft)' 
                              : 'bg-(--aura-surface-raised) text-(--aura-text) rounded-tr-none border border-(--aura-border)'
                            }
                          `}>
                            <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{msg.body}</p>
                            <div className={`text-[9px] mt-2 flex items-center gap-1 ${isMe ? 'text-white/60' : 'text-(--aura-text-tertiary)'}`}>
                              <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              {isMe && <Shield size={10} className="opacity-50" />}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    
                    {/* Fallback if no history yet */}
                    {conversationHistory.length === 0 && (
                       <div className="flex flex-col items-end">
                        <span className="text-[10px] font-bold mb-1 px-2 uppercase tracking-widest opacity-50" style={{ color: 'var(--aura-text)' }}>
                          {t('inbox.label_anonymous')}
                        </span>
                        <div className="max-w-[85%] p-4 rounded-2xl bg-(--aura-surface-raised) text-(--aura-text) rounded-tr-none border border-(--aura-border)">
                          <p className="text-[15px] leading-relaxed">{selectedMessage.body}</p>
                          <p className="text-[9px] mt-2 opacity-50">
                            {new Date(selectedMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Reply Section */}
                  {selectedMessage.senderID ? (
                    <div className="p-5 rounded-xl sticky bottom-0" style={{ background: 'var(--aura-surface)', border: '1px solid var(--aura-border)', boxShadow: 'var(--aura-shadow-lg)' }}>
                      <p className="text-xs font-semibold mb-3" style={{ color: 'var(--aura-text-secondary)' }}>
                        {t('inbox.reply_to', { name: t('threads.anonymous_user') })}
                      </p>
                      <form onSubmit={handleReply} className="flex gap-2">
                        <input 
                          type="text"
                          placeholder={t('inbox.reply_placeholder')}
                          className="input-field flex-1 h-10 text-sm"
                          value={replyBody}
                          onChange={(e) => setReplyBody(e.target.value)}
                        />
                        <button 
                          type="submit"
                          disabled={sending || !replyBody.trim()}
                          className="btn-primary h-10 px-4 shrink-0"
                        >
                          {sending ? (
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          ) : (
                            <Send size={15} />
                          )}
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl text-center" style={{ background: 'var(--aura-surface-raised)', border: '1px dashed var(--aura-border)' }}>
                      <p className="text-xs" style={{ color: 'var(--aura-text-tertiary)' }}>
                        {t('inbox.guests_no_reply')}
                      </p>
                    </div>
                  )}
                </motion.div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-center">
              <div>
                <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--aura-surface-raised)', color: 'var(--aura-text-tertiary)' }}>
                  <MessageSquare size={24} />
                </div>
                <h3 className="text-base font-semibold mb-1" style={{ color: 'var(--aura-text)' }}>{t('inbox.select_message_title')}</h3>
                <p className="text-sm max-w-xs" style={{ color: 'var(--aura-text-tertiary)' }}>
                  {t('inbox.select_message_desc')}
                </p>
              </div>
            </div>
          )}
        </div>
        
        <ConfirmModal 
          isOpen={isDeleteModalOpen}
          title={t('inbox.delete_confirm_title')}
          message={t('inbox.delete_confirm_msg')}
          onConfirm={confirmDelete}
          onCancel={() => { setIsDeleteModalOpen(false); setMessageToDelete(null); }}
          confirmText={t('common.delete')}
          cancelText={t('common.cancel')}
          type="danger"
        />
      </main>
    </div>
  );
}
