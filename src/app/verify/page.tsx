'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import api from '@/services/api-service';
import Link from 'next/link';
import { motion } from 'framer-motion';

import { useTranslation } from '@/context/LanguageContext';
import Navbar from '@/components/Navbar';

export default function VerifyPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const pendingEmail = localStorage.getItem('pendingVerificationEmail');
    if (!pendingEmail) {
      router.push('/signup');
      return;
    }
    setEmail(pendingEmail);
  }, [router]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/verify', { email, code });
      if (response.message === 'Account verified successfully' || response.success) {
        toast.success(t('verify.toast_success'));
        setSuccess(t('verify.success_msg'));
        localStorage.removeItem('pendingVerificationEmail');
        setTimeout(() => router.push('/login'), 2000);
      } else {
        const msg = response.error || t('verify.error_failed');
        toast.error(msg);
        setError(msg);
      }
    } catch (err) {
      toast.error(t('verify.error_sync'));
      setError(t('auth.error_connection'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'var(--aura-bg)' }}>
      <Navbar />
      <div className="flex items-center justify-center p-6 pt-32 min-h-screen relative">
      {/* Background Decorations */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[120px] opacity-20" style={{ background: 'var(--aura-primary)' }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[120px] opacity-10" style={{ background: 'var(--aura-accent)' }} />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="p-8 rounded-2xl" style={{ border: '1px solid var(--aura-border)', background: 'var(--aura-surface)', boxShadow: 'var(--aura-shadow-lg)' }}>
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6" style={{ background: 'var(--aura-primary-soft)', color: 'var(--aura-primary)' }}>
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold tracking-tight mb-2" style={{ color: 'var(--aura-text)' }}>
              {t('verify.title')}
            </h1>
            <p className="text-sm" style={{ color: 'var(--aura-text-secondary)' }}>
              {t('verify.subtitle', { email })}
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl mb-6 text-sm text-center" style={{ background: 'var(--aura-danger-soft)', color: 'var(--aura-danger)' }}>
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 rounded-xl mb-6 text-sm text-center" style={{ background: 'var(--aura-accent-soft)', color: 'var(--aura-accent)' }}>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-center" style={{ color: 'var(--aura-text-secondary)' }}>
                {t('verify.label')}
              </label>
              <input
                type="text"
                maxLength={6}
                placeholder="000000"
                required
                className="input-field text-center text-2xl tracking-[0.5em] font-mono"
                style={{ height: '60px' }}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))}
              />
            </div>
            
            <button
              type="submit"
              disabled={loading || code.length < 6}
              className="btn-primary w-full h-11"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
              ) : (
                t('verify.button')
              )}
            </button>
          </form>

          <p className="text-center mt-8 text-sm" style={{ color: 'var(--aura-text-secondary)' }}>
            {t('verify.resend_prompt')}{' '}
            <button type="button" className="font-semibold hover:underline" style={{ color: 'var(--aura-primary)' }}>
              {t('verify.resend_button')}
            </button>
          </p>
        </div>

        <div className="text-center mt-8">
          <Link href="/login" className="text-xs font-medium hover:underline" style={{ color: 'var(--aura-text-tertiary)' }}>
            {t('verify.back_to_login')}
          </Link>
        </div>
      </motion.div>
      </div>
    </div>
  );
}
