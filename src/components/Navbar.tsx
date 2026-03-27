'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, User, MessageSquare, Shield, Menu, X, ArrowRight, Sparkles, Languages } from 'lucide-react';
import { useTranslation } from '@/context/LanguageContext';
import { useNotifications } from '@/context/NotificationContext';

export default function Navbar({ hideLinks = false }: { hideLinks?: boolean }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { locale, setLocale, t } = useTranslation();
  const { totalCount, messageCount } = useNotifications();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setIsLoggedIn(true);
      try {
        setUser(JSON.parse(userData));
      } catch (e) {
        console.error('Failed to parse user data');
      }
    }
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUser(null);
    router.push('/login');
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-100 transition-all duration-500 px-6 py-6 ${scrolled ? 'py-4' : 'py-8'}`}>
      <div className={`
        max-w-7xl mx-auto rounded-4xl transition-all duration-500 px-8 py-4 flex items-center justify-between border
        glass border-primary/30 shadow-2xl backdrop-blur-2xl
        ${scrolled 
          ? 'bg-white/95 dark:bg-zinc-950/95 shadow-2xl' 
          : 'bg-white/85 dark:bg-zinc-950/85 shadow-xl'}
      `}>
        <Link href="/" className="flex items-center gap-3 group">
          <img src="/favicon.png" className="w-10 h-10 object-contain group-hover:scale-110 transition-transform duration-300 drop-shadow-lg" alt="Saraha" />
          <span className="text-2xl font-black tracking-tighter text-[var(--aura-text)] uppercase">
            {t('common.saraha_brand')}<span className="text-primary italic">.</span>
          </span>
        </Link>

        {/* Language Toggle Quick Access */}
        {!hideLinks && (
          <button 
            onClick={() => setLocale(locale === 'en' ? 'ar' : 'en')}
            className="hidden md:flex items-center gap-2 px-4 py-2 glass rounded-xl text-xs font-bold uppercase tracking-widest text-[var(--aura-text)] hover:text-primary transition-all border-primary/20"
          >
            <Languages size={14} />
            {locale === 'en' ? 'العربية' : 'English'}
          </button>
        )}

        {/* Desktop Navigation */}
        {!hideLinks && (
          <div className="hidden md:flex items-center gap-6">
            {isLoggedIn ? (
              <>
                <Link href="/messages" className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--aura-text)] hover:text-primary transition-colors flex items-center gap-2 relative">
                  <MessageSquare size={14} /> {t('common.inbox')}
                  {messageCount > 0 && (
                    <span className="absolute -top-2 -right-2 w-4 h-4 bg-(--aura-danger) text-white text-[8px] flex items-center justify-center rounded-full font-bold border border-white dark:border-zinc-950">
                      {messageCount > 9 ? '9+' : messageCount}
                    </span>
                  )}
                </Link>
                <Link href="/profile" className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--aura-text)] hover:text-primary transition-colors flex items-center gap-2">
                  <User size={14} /> {t('common.profile')}
                </Link>
                <div className="w-px h-6 bg-slate-200 dark:bg-slate-800" />
                <button 
                  onClick={handleLogout}
                  className="text-xs font-bold uppercase tracking-[0.1em] text-red-500 hover:text-red-600 transition-colors flex items-center gap-2"
                >
                  <LogOut size={14} /> {t('common.logout')}
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--aura-text)] hover:text-primary transition-colors">
                  {t('common.login')}
                </Link>
                <Link href="/signup" className="btn-primary h-12 px-8">
                  {t('common.signup')}
                  <ArrowRight size={14} className={locale === 'ar' ? 'rotate-180' : ''} />
                </Link>
              </>
            )}
          </div>
        )}

        {/* Mobile Toggle */}
        {!hideLinks ? (
          <button 
            className="md:hidden p-3 rounded-2xl bg-slate-100 dark:bg-zinc-800 text-slate-900 dark:text-white relative"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            {!isMenuOpen && totalCount > 0 && (
              <span className="absolute top-1 right-1 w-3 h-3 bg-(--aura-danger) rounded-full border-2 border-white dark:border-zinc-800" />
            )}
          </button>
        ) : (
          <button 
            onClick={() => setLocale(locale === 'en' ? 'ar' : 'en')}
            className="flex items-center gap-2 px-4 py-2 glass rounded-xl text-xs font-bold uppercase tracking-widest text-[var(--aura-text)] hover:text-primary transition-all border-primary/20"
          >
            <Languages size={14} />
            {locale === 'en' ? 'العربية' : 'English'}
          </button>
        )}
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="md:hidden mt-4 glass p-8 rounded-[2.5rem] border-primary/20 flex flex-col gap-6 shadow-2xl"
          >
            {isLoggedIn ? (
              <>
                <Link onClick={() => setIsMenuOpen(false)} href="/messages" className="flex items-center justify-between text-lg font-black uppercase tracking-tighter">
                  <span className="flex items-center gap-3">
                    {t('common.inbox')}
                    {messageCount > 0 && (
                      <span className="px-2 py-0.5 bg-(--aura-danger) text-white text-[10px] rounded-full">
                        {messageCount}
                      </span>
                    )}
                  </span>
                  <MessageSquare size={20} className="text-primary" />
                </Link>
                <Link onClick={() => setIsMenuOpen(false)} href="/profile" className="flex items-center justify-between text-lg font-black uppercase tracking-tighter">
                  {t('common.profile')} <User size={20} className="text-primary" />
                </Link>
                <button 
                   onClick={() => {
                     setLocale(locale === 'en' ? 'ar' : 'en');
                     setIsMenuOpen(false);
                   }}
                   className="flex items-center justify-between text-lg font-black uppercase tracking-tighter text-slate-500"
                >
                  {locale === 'en' ? 'العربية' : 'English'} <Languages size={20} className="text-primary" />
                </button>
                <button onClick={handleLogout} className="flex items-center justify-between text-lg font-black uppercase tracking-tighter text-red-500">
                  {t('common.logout')} <LogOut size={20} />
                </button>
              </>
            ) : (
              <>
                <Link onClick={() => setIsMenuOpen(false)} href="/login" className="flex items-center justify-between text-lg font-black uppercase tracking-tighter">
                  {t('common.login')} <ArrowRight size={20} className={`text-primary ${locale === 'ar' ? 'rotate-180' : ''}`} />
                </Link>
                <Link onClick={() => setIsMenuOpen(false)} href="/signup" className="btn-primary h-16 text-lg">
                  {t('common.signup')}
                  <Sparkles size={20} />
                </Link>
                <button 
                   onClick={() => {
                     setLocale(locale === 'en' ? 'ar' : 'en');
                     setIsMenuOpen(false);
                   }}
                   className="flex items-center justify-between text-lg font-black uppercase tracking-tighter text-slate-500"
                >
                  {locale === 'en' ? 'العربية' : 'English'} <Languages size={20} className="text-primary" />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
