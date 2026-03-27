'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Inbox, MessageSquare, User, Settings, LogOut, Shield,
  Home, Sparkles, Languages, ChevronLeft, ChevronRight, Search
} from 'lucide-react';
import { useTranslation } from '@/context/LanguageContext';
import { useNotifications } from '@/context/NotificationContext';
import { useState } from 'react';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t, locale, setLocale } = useTranslation();
  const { messageCount, conversationCount } = useNotifications();
  const [collapsed, setCollapsed] = useState(false);

  const NAV_ITEMS = [
    { icon: Home, label: 'Home', href: '/' },
    { icon: Search, label: 'Search', href: '/conversations' },
    { icon: Inbox, label: 'Inbox', href: '/messages', badge: messageCount },
    { icon: User, label: 'Profile', href: '/profile' },
    { icon: Settings, label: 'Settings', href: '/settings' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <aside 
      className={`hidden md:flex flex-col fixed top-0 h-screen z-40 transition-all duration-300 ${collapsed ? 'w-[72px]' : 'w-[240px]'} ${locale === 'ar' ? 'right-0' : 'left-0'}`}
      style={{ 
        background: 'var(--aura-surface)', 
        borderInlineEnd: '1px solid var(--aura-border)'
      }}
    >
      {/* Logo */}
      <div className="p-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <img src="/favicon.png" className="w-9 h-9 object-contain shrink-0 drop-shadow-md" alt="Saraha" />
          {!collapsed && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-lg font-bold tracking-tight" style={{ color: 'var(--aura-text)' }}>
              {t('common.saraha_brand')}
            </motion.span>
          )}
        </Link>
        <button onClick={() => setCollapsed(!collapsed)} className="p-1 rounded-md hover:bg-(--aura-surface-raised) transition-colors" style={{ color: 'var(--aura-text-tertiary)' }}>
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div className={`
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative
                ${isActive 
                  ? 'text-primary' 
                  : 'text-(--aura-text-secondary) hover:text-(--aura-text) hover:bg-(--aura-surface-raised)'
                }
              `}
                style={isActive ? { background: 'var(--aura-primary-soft)' } : {}}
              >
                {isActive && (
                  <motion.div layoutId="sidebar-active" className="absolute inset-s-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-full" style={{ background: 'var(--aura-primary)' }} />
                )}
                <div className="relative">
                  <item.icon size={18} />
                  {collapsed && (item.badge ?? 0) > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-(--aura-danger) border-2 border-(--aura-surface) rounded-full" />
                  )}
                </div>
                {!collapsed && (
                  <div className="flex-1 flex items-center justify-between">
                    <span>{t(`common.${item.label.toLowerCase()}`)}</span>
                    {(item.badge ?? 0) > 0 && (
                      <span 
                        className="px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                        style={{ background: 'var(--aura-primary)', color: 'white' }}
                      >
                        {item.badge! > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-3 space-y-1" style={{ borderTop: '1px solid var(--aura-border)' }}>
        <button 
          onClick={() => setLocale(locale === 'en' ? 'ar' : 'en')}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-(--aura-text-secondary) hover:text-(--aura-text) hover:bg-(--aura-surface-raised)"
        >
          <Languages size={18} />
          {!collapsed && <span>{locale === 'en' ? 'العربية' : 'English'}</span>}
        </button>
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all hover:bg-(--aura-danger-soft)"
          style={{ color: 'var(--aura-danger)' }}
        >
          <LogOut size={18} />
          {!collapsed && <span>{t('common.logout')}</span>}
        </button>
      </div>
    </aside>
  );
}
