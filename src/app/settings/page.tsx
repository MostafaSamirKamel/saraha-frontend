'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Bell, Lock, Eye, Database, Shield, ChevronRight, Languages,
  Monitor, Moon, Sun, Globe
} from 'lucide-react';
import { toast } from 'react-toastify';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import api from '@/services/api-service';
import { useTranslation } from '@/context/LanguageContext';

export default function SettingsPage() {
  const router = useRouter();
  const { locale, setLocale, t } = useTranslation();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { router.push('/login'); return; }
    const fetchUser = async () => {
      try {
        const response = await api.get('/auth/profile', token || '');
        setUser(response.user);
      } catch (err) {}
      finally { setLoading(false); }
    };
    fetchUser();
  }, [router]);

  const handleUpdatePreference = async (key: string, value: any) => {
    setUpdating(key);
    if (key === 'theme') {
      if (value === 'dark' || (value === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      } else if (value === 'light') {
        document.documentElement.classList.add('light');
        document.documentElement.classList.remove('dark');
      } else {
        document.documentElement.classList.remove('dark', 'light');
      }
    }
    try {
      const token = localStorage.getItem('token');
      const newPreferences = { ...user.preferences, [key]: value };
      const response = await api.put('/auth/profile', { preferences: newPreferences }, token || '');
      setUser(response.user);
      localStorage.setItem('user', JSON.stringify(response.user));
      toast.success(t('settings.toast_updated'));
    } catch (err) {
      toast.error(t('settings.toast_update_failed'));
    } finally {
      setUpdating(null);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--aura-bg)' }}>
      <div className="w-8 h-8 border-3 rounded-full animate-spin" style={{ borderColor: 'var(--aura-border)', borderTopColor: 'var(--aura-primary)' }} />
    </div>
  );

  const themeIcon = (theme: string) => {
    switch(theme) {
      case 'light': return <Sun size={14} />;
      case 'dark': return <Moon size={14} />;
      default: return <Monitor size={14} />;
    }
  };

  const SECTIONS: { title: string; items: { id: string; icon: any; title: string; desc: string; badge: string; badgeIcon?: React.ReactNode; isToggle?: boolean; toggleValue?: boolean; action: () => void; }[] }[] = [
    {
      title: t('settings.section_general'),
      items: [
        { 
          id: 'theme', icon: Eye, 
          title: t('settings.item_appearance_title'), 
          desc: t('settings.item_appearance_desc'),
          badge: user?.preferences?.theme || 'dark',
          badgeIcon: themeIcon(user?.preferences?.theme || 'dark'),
          action: () => {
            const themes = ['light', 'dark', 'system'];
            const current = user?.preferences?.theme || 'dark';
            const next = themes[(themes.indexOf(current) + 1) % themes.length];
            handleUpdatePreference('theme', next);
          }
        },
        { 
          id: 'language', icon: Languages, 
          title: t('settings.item_language_title'), 
          desc: t('settings.item_language_desc'),
          badge: locale === 'en' ? 'English' : 'العربية',
          action: () => setLocale(locale === 'en' ? 'ar' : 'en')
        },
      ]
    },
    {
      title: t('settings.section_privacy'),
      items: [
        { 
          id: 'notifications', icon: Bell, 
          title: t('settings.item_notifications_title'), 
          desc: t('settings.item_notifications_desc'),
          badge: user?.preferences?.notifications ? 'On' : 'Off',
          isToggle: true,
          toggleValue: !!user?.preferences?.notifications,
          action: () => handleUpdatePreference('notifications', !user?.preferences?.notifications)
        },
        { 
          id: 'privacy', icon: Lock, 
          title: t('settings.item_privacy_title'), 
          desc: t('settings.item_privacy_desc'),
          badge: user?.preferences?.privacy || 'Standard',
          action: () => {
            const levels = ['low', 'standard', 'high'];
            const current = user?.preferences?.privacy || 'standard';
            const next = levels[(levels.indexOf(current) + 1) % levels.length];
            handleUpdatePreference('privacy', next);
          }
        },
      ]
    },
    {
      title: t('settings.section_data'),
      items: [
        { 
          id: 'export', icon: Database, 
          title: t('settings.item_export_title'), 
          desc: t('settings.item_export_desc'),
          badge: t('settings.badge_available'),
          action: () => toast.info(t('settings.export_requested'))
        },
      ]
    },
  ];

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--aura-bg)' }}>
      <Sidebar />
      <MobileNav />
      
      <main className={`flex-1 ${locale === 'ar' ? 'md:mr-[240px]' : 'md:ml-[240px]'} pt-6 pb-24 md:pb-8 px-4 md:px-8 overflow-y-auto`}>
        <div className="max-w-2xl mx-auto space-y-8">

          {/* Header */}
          <div className={locale === 'ar' ? 'text-right' : ''}>
            <h1 className="text-2xl font-bold tracking-tight mb-1" style={{ color: 'var(--aura-text)' }}>{t('settings.title')}</h1>
            <p className="text-sm" style={{ color: 'var(--aura-text-secondary)' }}>{t('settings.subtitle')}</p>
          </div>

          {/* Settings Sections */}
          {SECTIONS.map((section, sIdx) => (
            <div key={section.title}>
              <h3 className={`text-xs font-semibold uppercase tracking-wider mb-3 px-1 ${locale === 'ar' ? 'text-right' : ''}`} style={{ color: 'var(--aura-text-tertiary)' }}>
                {section.title}
              </h3>
              <div className="rounded-xl overflow-hidden" style={{ background: 'var(--aura-surface)', border: '1px solid var(--aura-border)' }}>
                {section.items.map((item, iIdx) => (
                  <motion.button 
                    key={item.id}
                    onClick={item.action}
                    disabled={updating === item.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: (sIdx * 0.1) + (iIdx * 0.05) }}
                    className={`w-full flex items-center justify-between p-4 transition-all group ${locale === 'ar' ? 'flex-row-reverse text-right' : 'text-left'}`}
                    style={iIdx < section.items.length - 1 ? { borderBottom: '1px solid var(--aura-border)' } : {}}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--aura-surface-raised)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <div className={`flex items-center gap-3 ${locale === 'ar' ? 'flex-row-reverse' : ''}`}>
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
                        style={{ 
                          background: updating === item.id ? 'var(--aura-primary)' : 'var(--aura-surface-raised)',
                          color: updating === item.id ? 'white' : 'var(--aura-text-secondary)'
                        }}
                      >
                        <item.icon size={16} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: 'var(--aura-text)' }}>{item.title}</p>
                        <p className="text-xs" style={{ color: 'var(--aura-text-tertiary)' }}>{item.desc}</p>
                      </div>
                    </div>
                    <div className={`flex items-center gap-2 ${locale === 'ar' ? 'flex-row-reverse' : ''}`}>
                      {item.isToggle ? (
                        <div className="w-10 h-6 rounded-full p-0.5 transition-colors" style={{ background: item.toggleValue ? 'var(--aura-primary)' : 'var(--aura-border)' }}>
                          <motion.div 
                            className="w-5 h-5 rounded-full bg-white shadow-sm"
                            animate={{ x: item.toggleValue ? 16 : 0 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                          />
                        </div>
                      ) : (
                        <>
                          <span className="text-xs font-medium capitalize flex items-center gap-1" style={{ color: 'var(--aura-text-secondary)' }}>
                            {'badgeIcon' in item && item.badgeIcon}
                            {item.badge}
                          </span>
                          <ChevronRight size={14} className={`transition-colors ${locale === 'ar' ? 'rotate-180' : ''}`} style={{ color: 'var(--aura-text-tertiary)' }} />
                        </>
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          ))}

          {/* Footer */}
          <div className="text-center pt-4 pb-8">
            <div className="flex items-center justify-center gap-1.5 mb-2">
              <Shield size={14} style={{ color: 'var(--aura-primary)' }} />
              <span className="text-xs font-semibold" style={{ color: 'var(--aura-text-secondary)' }}>{t('common.saraha_brand')}</span>
            </div>
            <p className="text-[10px]" style={{ color: 'var(--aura-text-tertiary)' }}>{t('settings.version')} 2.5.0 • © 2026 {t('common.saraha_brand')}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
