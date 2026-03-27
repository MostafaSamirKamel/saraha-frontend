'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Home, Inbox, MessageSquare, User, Settings, Search } from 'lucide-react';
import { useTranslation } from '@/context/LanguageContext';

// TABS are defined inside the component to use notifications context

import { useNotifications } from '@/context/NotificationContext';

export default function MobileNav() {
  const pathname = usePathname();
  const { t } = useTranslation();
  const { messageCount, conversationCount } = useNotifications();

  const TABS = [
    { icon: Home, label: 'Home', href: '/' },
    { icon: Search, label: 'Search', href: '/conversations' },
    { icon: Inbox, label: 'Inbox', href: '/messages', badge: messageCount },
    { icon: User, label: 'Profile', href: '/profile' },
    { icon: Settings, label: 'More', href: '/settings' },
  ];

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
      style={{ 
        background: 'var(--aura-surface)', 
        borderTop: '1px solid var(--aura-border)',
        boxShadow: '0 -4px 20px rgba(0,0,0,0.06)'
      }}
    >
      <div className="flex items-center justify-around h-16 px-2 max-w-lg mx-auto">
        {TABS.map((tab) => {
          const isActive = pathname === tab.href;
          return (
            <Link key={tab.href} href={tab.href} className="flex-1">
              <div className="flex flex-col items-center justify-center gap-0.5 py-1 relative">
                {isActive && (
                  <motion.div 
                    layoutId="mobile-tab-active"
                    className="absolute -top-0.5 w-6 h-0.5 rounded-full"
                    style={{ background: 'var(--aura-primary)' }}
                  />
                )}
                <div className="relative">
                  <tab.icon 
                    size={20} 
                    strokeWidth={isActive ? 2.5 : 1.8}
                    style={{ color: isActive ? 'var(--aura-primary)' : 'var(--aura-text-tertiary)' }}
                  />
                  {(tab.badge ?? 0) > 0 && (
                    <span 
                      className="absolute -top-1.5 -right-1.5 flex items-center justify-center min-w-[14px] h-[14px] px-0.5 rounded-full text-[8px] font-bold border border-(--aura-surface)"
                      style={{ background: 'var(--aura-danger)', color: 'white' }}
                    >
                      {tab.badge! > 9 ? '9+' : tab.badge}
                    </span>
                  )}
                </div>
                <span 
                  className="text-[10px] font-medium"
                  style={{ color: isActive ? 'var(--aura-primary)' : 'var(--aura-text-tertiary)' }}
                >
                  {t(`common.${tab.label.toLowerCase()}`)}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
      {/* Safe area for phones with home indicator */}
      <div className="h-[env(safe-area-inset-bottom)]" style={{ background: 'var(--aura-surface)' }} />
    </nav>
  );
}
