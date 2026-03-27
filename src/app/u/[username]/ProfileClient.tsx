'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, Send, Sparkles, MessageSquare, 
  Lock, ArrowRight, CheckCircle2, Globe, Heart,
  MessageCircle
} from 'lucide-react';
import { toast } from 'react-toastify';
import api from '@/services/api-service';
import { useTranslation } from '@/context/LanguageContext';

const PROMPTS = [
  'public_profile.prompt_1',
  'public_profile.prompt_2',
  'public_profile.prompt_3',
  'public_profile.prompt_4',
  'public_profile.prompt_5',
];

interface ProfileClientProps {
  initialUser: any;
  username: string;
}

export default function ProfileClient({ initialUser, username }: ProfileClientProps) {
  const { t, locale, setLocale } = useTranslation();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(!initialUser);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [user, setUser] = useState<any>(initialUser);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [startingChat, setStartingChat] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const cachedUser = localStorage.getItem('user');
    setIsLoggedIn(!!token);
    
    if (cachedUser) {
        try {
            const currentUser = JSON.parse(cachedUser);
            if (currentUser.username === username || currentUser.id === username || currentUser._id === username) {
                setIsOwnProfile(true);
            }
        } catch (e) {}
    }

    if (!user) {
        const fetchUser = async () => {
        try {
            const response = await api.get(`/user/${username}`);
            setUser(response.user);
        } catch (err) {
            console.error('Failed to fetch user:', err);
        } finally {
            setLoading(false);
        }
        };
        fetchUser();
    }
  }, [username, user]);

  const handleSend = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      const token = localStorage.getItem('token');
      await api.post('/messages', {
        receiverID: username,
        body: message
      }, token || undefined);
      setSent(true);
      toast.success(t('inbox.toast_reply_sent'));
    } catch (err) {
      toast.error(t('auth.error_generic'));
    } finally {
      setSending(false);
    }
  };

  const handleStartConversation = async () => {
    if (!isLoggedIn) {
        toast.info(t('public_profile.login_to_chat'));
        router.push('/login');
        return;
    }
    
    setStartingChat(true);
    try {
        const token = localStorage.getItem('token');
        const response = await api.startConversation(user?._id || username, token || '');
        if (response.conversation) {
            router.push('/conversations');
        }
    } catch (err) {
        toast.error(t('auth.error_generic'));
    } finally {
        setStartingChat(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-(--aura-bg)">
        <div className="w-12 h-12 border-4 border-(--aura-primary-soft) border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!user && !loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-(--aura-bg)">
        <div className="w-20 h-20 rounded-full bg-(--aura-danger-soft) flex items-center justify-center text-(--aura-danger) mb-6">
          <Globe size={40} />
        </div>
        <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--aura-text)' }}>{t('public_profile.not_found_title')}</h1>
        <p className="text-(--aura-text-secondary) mb-8">{t('public_profile.not_found_desc')}</p>
        <button onClick={() => router.push('/')} className="btn-primary px-8 h-12">{t('public_profile.return_home')}</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col" style={{ background: 'var(--aura-bg)' }}>
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full blur-[120px] opacity-20" style={{ background: 'var(--aura-primary)' }} />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full blur-[120px] opacity-10" style={{ background: 'var(--aura-accent)' }} />
      </div>

      {/* Top Header with Logo & Lang */}
      <div className="absolute top-0 left-0 w-full z-50 px-6 py-6 flex items-center justify-between">
        <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => router.push('/')}
        >
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center overflow-hidden transition-all group-hover:scale-110 group-hover:rotate-3 shadow-xl">
                <img src="/favicon.png" alt="Saraha" className="w-7 h-7 object-contain" />
            </div>
            <span className="text-xl font-black tracking-tighter text-white drop-shadow-md">SARAHA</span>
        </motion.div>

            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-2xl backdrop-blur-xl border border-(--aura-border) bg-(--aura-surface-soft) shadow-2xl transition-all duration-300 hover:scale-105 ${locale === 'ar' ? 'flex-row-reverse text-right' : ''}`}>
             <button 
             onClick={() => setLocale('en')}
             className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${locale === 'en' ? 'bg-primary text-white shadow-lg shadow-(--aura-primary-glow) scale-105' : 'text-(--aura-text-tertiary) hover:text-(--aura-text) hover:bg-(--aura-surface-raised)'}`}
             >
             EN
             </button>
             <button 
             onClick={() => setLocale('ar')}
             className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${locale === 'ar' ? 'bg-primary text-white shadow-lg shadow-(--aura-primary-glow) scale-105 font-arabic' : 'text-(--aura-text-tertiary) hover:text-(--aura-text) hover:bg-(--aura-surface-raised)'}`}
             >
             العربية
             </button>
         </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10 pt-32 pb-20">
        <div className="w-full max-w-xl">
          {!sent ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* Header */}
              <div className="text-center space-y-4">
                <div className="relative inline-block">
                  <div className="w-24 h-24 rounded-3xl overflow-hidden bg-(--aura-surface) border-2 border-(--aura-border) shadow-xl mx-auto">
                    {user?.profileImage ? (
                      <img src={user.profileImage} alt={user.username} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl font-bold uppercase" style={{ background: 'var(--aura-primary-soft)', color: 'var(--aura-primary)' }}>
                        {username?.[0]}
                      </div>
                    )}
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center text-accent border-2 border-white">
                    <CheckCircle2 size={18} fill="currentColor" className="text-white" />
                    <CheckCircle2 size={18} className="absolute" />
                  </div>
                </div>
                
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold flex items-center justify-center gap-2" style={{ color: 'var(--aura-text)' }}>
                    {user?.firstName} {user?.lastName}
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider" style={{ background: 'var(--aura-accent-soft)', color: 'var(--aura-accent)' }}>
                      {t('public_profile.verified_profile')}
                    </span>
                  </h2>
                  <p className="text-sm font-medium" style={{ color: 'var(--aura-text-tertiary)' }}>@{username}</p>
                </div>

                {!isOwnProfile && (
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleStartConversation}
                        disabled={startingChat}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg"
                        style={{ 
                            background: 'rgba(255, 255, 255, 0.05)', 
                            border: '1px solid var(--aura-border)',
                            color: 'var(--aura-text)'
                        }}
                    >
                        {startingChat ? (
                            <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <MessageCircle size={14} className="text-primary" />
                        )}
                        {t('public_profile.start_conversation')}
                    </motion.button>
                )}

                {user?.preferences?.bio && (
                  <p className="text-sm max-w-sm mx-auto leading-relaxed" style={{ color: 'var(--aura-text-secondary)' }}>
                    {user.preferences.bio}
                  </p>
                )}
              </div>

              {/* Message Input Area */}
              <div className="flex flex-col items-center gap-2 mb-8">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border"
                style={{ background: 'var(--aura-surface)', borderColor: 'var(--aura-border)', color: 'var(--aura-text-secondary)' }}
              >
                <div className="w-1 h-1 rounded-full bg-accent animate-pulse" />
                {t('public_profile.secure_line')}
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight" style={{ color: 'var(--aura-text)' }}>
                {t('public_profile.anonymous_vault')}
              </h1>
            </div>

              <div className="relative group">
                <div className="absolute -inset-0.5 bg-linear-to-r from-primary to-accent rounded-3xl blur opacity-20 group-focus-within:opacity-40 transition duration-500" />
                <div className="relative p-2 rounded-3xl bg-(--aura-surface) border border-(--aura-border) shadow-2xl overflow-hidden">
                <div className="absolute top-2 inset-inline-end-3 flex items-center gap-2">
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold"
                    style={{ background: 'var(--aura-bg)', border: '1px solid var(--aura-border)', color: 'var(--aura-text-tertiary)' }}
                  >
                    <Shield size={10} /> {t('common.encrypted')}
                  </div>
                </div>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t('public_profile.placeholder', { username })}
                  className="w-full bg-transparent border-none focus:ring-0 p-4 pt-12 resize-none min-h-[160px] text-lg"
                  style={{ color: 'var(--aura-text)', textAlign: locale === 'ar' ? 'right' : 'left' }}
                />
                <div className="absolute bottom-4 inset-inline-end-4 flex items-center gap-3">
                  <span className="text-[10px] font-medium" style={{ color: message.length > 450 ? 'var(--aura-danger)' : 'var(--aura-text-tertiary)' }}>
                    {message.length}/500 {t('common.characters')}
                  </span>
                </div>
                </div>
              </div>

              {/* Inspiration */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2 px-1">
                  <Sparkles size={14} className="text-primary" />
                  <span className="text-xs font-semibold" style={{ color: 'var(--aura-text-secondary)' }}>
                    {t('public_profile.need_inspiration')}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {PROMPTS.map((promptId, i) => (
                    <button
                      key={i}
                      onClick={() => setMessage(t(promptId))}
                      className="px-4 py-2 rounded-full text-xs font-medium transition-all hover:scale-105 active:scale-95 border"
                      style={{ background: 'var(--aura-surface)', borderColor: 'var(--aura-border)', color: 'var(--aura-text)' }}
                    >
                      {t(promptId)}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleSend}
                disabled={!message.trim() || sending}
                className="btn-primary w-full h-14 text-lg font-bold shadow-(--aura-primary-glow) disabled:opacity-50 disabled:shadow-none transition-all group"
              >
                {sending ? (
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                    {t('common.encrypting')}
                  </div>
                ) : (
                  <>
                    {t('common.send_to_vault')}
                    <ArrowRight size={20} className={`ml-2 group-hover:translate-x-1 transition-transform ${locale === 'ar' ? 'rotate-180 group-hover:-translate-x-1' : ''}`} />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-6 pt-4 border-t border-[var(--aura-border)]">
                <div className="flex items-center gap-2 text-[10px] font-bold" style={{ color: 'var(--aura-text-tertiary)' }}>
                  <Lock size={12} className="text-[var(--aura-accent)]" /> {t('public_profile.end_to_end_anonymous')}
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold" style={{ color: 'var(--aura-text-tertiary)' }}>
                  <Shield size={12} className="text-[var(--aura-primary)]" /> {t('public_profile.powered_by')}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center bg-(--aura-surface) p-12 rounded-3xl border border-(--aura-border) shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--aura-primary)] to-[var(--aura-accent)]" />
              <div className="w-16 h-16 rounded-2xl bg-[var(--aura-accent-soft)] flex items-center justify-center text-[var(--aura-accent)] mb-6 mx-auto">
                <Shield size={32} />
              </div>
              <h2 className="text-3xl font-bold mb-3" style={{ color: 'var(--aura-text)' }}>{t('public_profile.delivered')}</h2>
              <p className="mb-10 text-lg leading-relaxed px-4" style={{ color: 'var(--aura-text-secondary)' }}>
                {t('public_profile.delivered_desc')}
              </p>
              <button
                onClick={() => {
                  setSent(false);
                  setMessage('');
                }}
                className="btn-primary h-12 px-8 font-bold"
              >
                {t('public_profile.send_another')}
              </button>
            </motion.div>
          )}
        </div>
      </div>

      <footer className="py-12 px-6 text-center" style={{ borderTop: '1px solid var(--aura-border)' }}>
        <p className="text-sm font-medium" style={{ color: 'var(--aura-text-tertiary)' }}>
          {t('public_profile.footer_rights')}
        </p>
      </footer>
    </div>
  );
}
