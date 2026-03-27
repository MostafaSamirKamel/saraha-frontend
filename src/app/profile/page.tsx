'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  User, Mail, Camera, Copy, Check, Trash2, Shield,
  Link as LinkIcon, Share2, QrCode, X
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { toast } from 'react-toastify';
import api from '@/services/api-service';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import { useTranslation } from '@/context/LanguageContext';

export default function ProfilePage() {
  const { t, locale } = useTranslation();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showQR, setShowQR] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const cachedUser = localStorage.getItem('user');
    if (!token) { router.push('/login'); return; }
    if (cachedUser) {
      try { setUser(JSON.parse(cachedUser)); setLoading(false); } catch (e) {}
    }
    const fetchProfile = async () => {
      try {
        const response = await api.get('/auth/profile', token);
        if (response.user) { setUser(response.user); localStorage.setItem('user', JSON.stringify(response.user)); }
      } catch (err) {}
      finally { setLoading(false); }
    };
    fetchProfile();
  }, [router]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await api.put('/auth/profile', user, token || '');
      if (response.message === 'Profile updated') {
        toast.success(t('profile.toast_updated'));
        localStorage.setItem('user', JSON.stringify(user));
      } else {
        toast.error(response.error || t('profile.toast_update_failed'));
      }
    } catch (err) {
      toast.error(t('common.error'));
    } finally { setUpdating(false); }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error(t('common.error')); return; }
    setUploadingImage(true);
    const formData = new FormData();
    formData.append('image', file);
    try {
      const token = localStorage.getItem('token');
      const response = await api.uploadProfileImage(formData, token || '');
      if (response.user) { setUser(response.user); localStorage.setItem('user', JSON.stringify(response.user)); toast.success(t('profile.toast_photo_updated')); }
      else { toast.error(response.error || t('profile.toast_upload_failed')); }
    } catch (err) { toast.error(t('profile.toast_upload_failed')); }
    finally { setUploadingImage(false); }
  };

  const copyToClipboard = () => {
    const url = `${window.location.origin}/u/${user?.username || user?.id}`;
    navigator.clipboard.writeText(url);
    setCopySuccess(true);
    toast.success(t('profile.toast_copy_success'));
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/u/${user?.username || user?.id}`;
    const shareData = {
      title: locale === 'ar' ? 'أرسل لي رسالة مجهولة على صراحة' : 'Send me an anonymous message on Saraha',
      text: locale === 'ar' ? `أرسل لي رسالة مجهولة بأمان 🔒` : `Send me an anonymous message safely 🔒`,
      url,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(url);
        toast.success(t('profile.toast_copy_success'));
      }
    } catch (err) {
      // User cancelled share or error
      if ((err as Error).name !== 'AbortError') {
        await navigator.clipboard.writeText(url);
        toast.success(t('profile.toast_copy_success'));
      }
    }
  };

  const completeness = () => {
    let s = 0;
    if (user?.fullName) s += 33;
    if (user?.bio) s += 33;
    if (user?.profileImage || user?.profileImages?.length > 0) s += 34;
    return s;
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--aura-bg)' }}>
      <div className="w-8 h-8 border-3 rounded-full animate-spin" style={{ borderColor: 'var(--aura-border)', borderTopColor: 'var(--aura-primary)' }} />
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--aura-bg)' }}>
      <Sidebar />
      <MobileNav />
      
      <main className={`flex-1 ${locale === 'ar' ? 'md:mr-[240px]' : 'md:ml-[240px]'} pt-6 pb-24 md:pb-8 px-4 md:px-8 overflow-y-auto`}>
        <div className="max-w-3xl mx-auto space-y-6">

          {/* Header */}
          <div className={locale === 'ar' ? 'text-right' : ''}>
            <h1 className="text-2xl font-bold tracking-tight mb-1" style={{ color: 'var(--aura-text)' }}>{t('profile.title')}</h1>
            <p className="text-sm" style={{ color: 'var(--aura-text-secondary)' }}>{t('profile.subtitle')}</p>
          </div>

          {/* Share Link Card - HERO */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-xl relative overflow-hidden"
            style={{ background: 'var(--aura-primary)', color: 'white' }}
          >
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-40 h-40 rounded-full blur-[60px]" style={{ background: '#fff' }} />
            </div>
            <div className={`relative z-10 ${locale === 'ar' ? 'text-right' : ''}`}>
              <div className="flex items-center gap-2 mb-3">
                <LinkIcon size={16} className={locale === 'ar' ? 'rotate-180' : ''} />
                <span className="text-sm font-semibold">{t('profile.link_label')}</span>
              </div>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium bg-white/15 backdrop-blur-sm truncate text-start" dir="ltr">
                  {typeof window !== 'undefined' ? `${window.location.origin}/u/${user?.username || user?._id || user?.id}` : '...'}
                </div>
                <button onClick={copyToClipboard} className="p-2.5 rounded-lg bg-white/20 hover:bg-white/30 transition-colors">
                  {copySuccess ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>
              <div className="flex gap-2">
                <button onClick={handleShare} className="flex-1 py-2 px-4 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5">
                  <Share2 size={13} /> {t('profile.share')}
                </button>
                <button onClick={() => setShowQR(true)} className="py-2 px-4 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5">
                  <QrCode size={13} /> {t('profile.qr')}
                </button>
              </div>
            </div>
          </motion.div>

          {/* Profile Completeness */}
          <div className="p-4 rounded-xl" style={{ background: 'var(--aura-surface)', border: '1px solid var(--aura-border)' }}>
            <div className={`flex items-center justify-between mb-2 ${locale === 'ar' ? 'flex-row-reverse' : ''}`}>
              <span className="text-xs font-medium" style={{ color: 'var(--aura-text-secondary)' }}>{t('profile.completeness')}</span>
              <span className="text-xs font-semibold" style={{ color: 'var(--aura-primary)' }}>{completeness()}%</span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--aura-surface-raised)' }}>
              <motion.div initial={{ width: 0 }} animate={{ width: `${completeness()}%` }} 
                className="h-full rounded-full" style={{ background: 'var(--aura-primary)' }} />
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Avatar Card */}
            <div className="p-6 rounded-xl text-center" style={{ background: 'var(--aura-surface)', border: '1px solid var(--aura-border)' }}>
              <div className="relative w-24 h-24 mx-auto mb-4 group">
                <div className="w-full h-full rounded-2xl overflow-hidden" style={{ background: 'var(--aura-surface-raised)' }}>
                  {uploadingImage ? (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="w-6 h-6 border-2 rounded-full animate-spin" style={{ borderColor: 'var(--aura-border)', borderTopColor: 'var(--aura-primary)' }} />
                    </div>
                  ) : (user?.profileImages?.length > 0) ? (
                    <img src={user.profileImages[user.profileImages.length - 1]} alt={user.username || 'Profile'} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl font-bold" style={{ color: 'var(--aura-text-tertiary)' }}>
                      {user?.fullName?.[0] || '?'}
                    </div>
                  )}
                </div>
                <button onClick={() => fileInputRef.current?.click()} disabled={uploadingImage}
                  className={`absolute -bottom-1 p-1.5 rounded-lg text-white shadow-md ${locale === 'ar' ? '-left-1' : '-right-1'}`}
                  style={{ background: 'var(--aura-primary)' }}
                >
                  <Camera size={14} />
                </button>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
              </div>
              <h3 className="text-base font-semibold mb-0.5" style={{ color: 'var(--aura-text)' }}>{user?.fullName || 'Your Name'}</h3>
              <p className="text-xs" style={{ color: 'var(--aura-text-tertiary)' }}>@{user?.username || 'username'}</p>
            </div>

            {/* Edit Form */}
            <form onSubmit={handleUpdate} className="lg:col-span-2 p-6 rounded-xl space-y-4"
              style={{ background: 'var(--aura-surface)', border: '1px solid var(--aura-border)' }}
            >
              <h3 className={`text-sm font-semibold mb-4 ${locale === 'ar' ? 'text-right' : ''}`} style={{ color: 'var(--aura-text)' }}>{t('profile.edit_title')}</h3>
              
              <div className="space-y-1.5">
                <label className={`text-xs font-medium flex items-center gap-1.5 ${locale === 'ar' ? 'flex-row-reverse text-right' : ''}`} style={{ color: 'var(--aura-text-secondary)' }}>
                  <User size={12} /> {t('profile.fullname_label')}
                </label>
                <input type="text" className={`input-field ${locale === 'ar' ? 'text-right' : ''}`} value={user?.fullName || ''} onChange={(e) => setUser({...user, fullName: e.target.value})} />
              </div>

              <div className="space-y-1.5">
                <label className={`text-xs font-medium flex items-center gap-1.5 ${locale === 'ar' ? 'flex-row-reverse text-right' : ''}`} style={{ color: 'var(--aura-text-secondary)' }}>
                  <Mail size={12} /> {t('profile.email_label')}
                </label>
                <input type="email" disabled className={`input-field opacity-50 cursor-not-allowed ${locale === 'ar' ? 'text-right' : ''}`} value={user?.email || ''} />
              </div>

              <div className="space-y-1.5">
                <label className={`text-xs font-medium ${locale === 'ar' ? 'text-right' : ''}`} style={{ color: 'var(--aura-text-secondary)' }}>{t('profile.bio_label')}</label>
                <textarea className={`input-field h-20 resize-none ${locale === 'ar' ? 'text-right' : ''}`} placeholder={t('profile.bio_placeholder')}
                  value={user?.bio || ''} onChange={(e) => setUser({...user, bio: e.target.value})} />
              </div>

              <div className={`flex ${locale === 'ar' ? 'justify-end' : ''}`}>
                <button type="submit" disabled={updating} className="btn-primary h-10 px-6 text-sm">
                  {updating ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : t('common.save')}
                </button>
              </div>
            </form>
          </div>

          {/* Danger Zone */}
          <div className="p-5 rounded-xl flex items-center justify-between" style={{ background: 'var(--aura-danger-soft)', border: '1px solid transparent' }}>
            <div className={`flex items-center gap-3 ${locale === 'ar' ? 'flex-row-reverse' : ''}`}>
              <Trash2 size={18} style={{ color: 'var(--aura-danger)' }} />
              <div className={locale === 'ar' ? 'text-right' : ''}>
                <p className="text-sm font-semibold" style={{ color: 'var(--aura-danger)' }}>{t('profile.delete_title')}</p>
                <p className="text-xs" style={{ color: 'var(--aura-text-secondary)' }}>{t('profile.danger_desc')}</p>
              </div>
            </div>
            <button className="btn-danger text-xs h-9 px-4">{t('profile.delete_button')}</button>
          </div>

        </div>
      </main>

      {/* QR Modal */}
      {showQR && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-sm rounded-3xl p-8 relative overflow-hidden"
            style={{ background: 'var(--aura-surface)', border: '1px solid var(--aura-border)' }}
          >
            <button onClick={() => setShowQR(false)} className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10" style={{ color: 'var(--aura-text-tertiary)' }}>
              <X size={20} />
            </button>
            <div className="text-center mb-6">
              <img src="/favicon.png" className="w-14 h-14 object-contain mx-auto mb-4 drop-shadow-lg" alt="Saraha" />
              <h3 className="text-xl font-bold tracking-tight mb-1" style={{ color: 'var(--aura-text)' }}>{t('profile.qr')}</h3>
              <p className="text-xs" style={{ color: 'var(--aura-text-tertiary)' }}>@{user?.username}</p>
            </div>
            <div className="bg-white p-6 rounded-3xl mx-auto w-fit shadow-xl mb-6">
              <QRCodeCanvas 
                value={`${typeof window !== 'undefined' ? window.location.origin : ''}/u/${user?.username}`}
                size={200}
                level="H"
                includeMargin={false}
                imageSettings={{
                  src: "/favicon.png",
                  x: undefined,
                  y: undefined,
                  height: 48,
                  width: 48,
                  excavate: true,
                }}
              />
            </div>
            <p className="text-center text-[10px] font-medium uppercase tracking-widest opacity-30" style={{ color: 'var(--aura-text)' }}>
              AES-256 SECURED VAULT
            </p>
          </motion.div>
        </div>
      )}
    </div>
  );
}
