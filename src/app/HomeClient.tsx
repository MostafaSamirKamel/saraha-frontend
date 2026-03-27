'use client';

import Link from "next/link";
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { 
  Shield, ArrowRight, MessageCircle, 
  Share2, Lock, Eye, Sparkles, 
  Globe, ChevronDown, Star, Users, Zap,
  Heart, MessageSquare, Languages
} from "lucide-react";
import { useTranslation } from "@/context/LanguageContext";
import Navbar from "@/components/Navbar";

/* ── FAQ Accordion ── */
const FAQItem = ({ question, answer }: { question: string, answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { locale } = useTranslation();
  return (
    <div className="border-b border-(--aura-border)">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-5 flex items-center justify-between text-start group"
      >
        <span className="text-[15px] font-semibold text-(--aura-text) group-hover:text-primary transition-colors">{question}</span>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={18} className="text-(--aura-text-tertiary) group-hover:text-primary" />
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-(--aura-text-secondary) text-sm leading-relaxed text-start">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ── Message Slider (Visuals) ── */
const MessageSlider = () => {
  const { t, locale } = useTranslation();
  
  const messages = [
    { id: 1, text: t('home.floating_1'), color: 'var(--aura-primary)', delay: 0 },
    { id: 2, text: t('home.floating_2'), color: '#a29bfe', delay: 2 },
    { id: 3, text: t('home.floating_3'), color: '#81ecec', delay: 4 },
    { id: 4, text: t('home.hero_badge'), color: 'var(--aura-accent)', delay: 6 },
  ];

  return (
    <div className="relative w-full h-[400px] flex items-center justify-center overflow-hidden">
      {/* Background Glow for Visuals */}
      <div className="absolute inset-0 bg-(--aura-primary-glow) opacity-20 blur-[100px] rounded-full" />
      
      <div className="relative w-full max-w-[320px] space-y-4">
        {messages.map((msg, i) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, x: locale === 'ar' ? -50 : 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ 
              delay: msg.delay, 
              duration: 0.8, 
              ease: [0.22, 1, 0.36, 1],
              opacity: { duration: 0.5 }
            }}
            className="p-4 rounded-2xl shadow-xl border backdrop-blur-md"
            style={{ 
              background: '(aura-surface)', 
              borderColor: msg.color,
              boxShadow: '(aura-shadow-lg)'
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full" style={{ background: msg.color }} />
              <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '(aura-text-tertiary)' }}>
                {t('common.anonymous')}
              </span>
            </div>
            <p className="text-sm font-medium" style={{ color: 'var(--aura-text)' }}>{msg.text}</p>
          </motion.div>
        ))}
        
        {/* Animated Sparkles */}
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute -top-10 -right-10 text-primary"
        >
          <Sparkles size={40} />
        </motion.div>
      </div>
    </div>
  );
};

export default function HomeClient() {
  const { t, locale, setLocale } = useTranslation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) setIsLoggedIn(true);
  }, []);

  const fadeUp: any = {
    hidden: { opacity: 0, y: 24 },
    visible: (i: number = 0) => ({
      opacity: 1, y: 0,
      transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' }
    })
  };

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'var(--aura-bg)' }}>

      {/* ═══ Navbar ═══ */}
      <Navbar />
      
      {/* ═══ Hero Section ═══ */}
      <section className="relative pt-32 lg:pt-48 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            
            {/* Text Content */}
            <div className={`flex-1 relative z-10 ${locale === 'ar' ? 'text-right' : 'text-left'}`}>
              <motion.div custom={0} initial="hidden" animate="visible" variants={fadeUp}>
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-6 ${locale === 'ar' ? 'flex-row-reverse' : ''}`} 
                     style={{ background: 'var(--aura-primary-soft)', color: 'var(--aura-primary)' }}>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                  </span>
                  {t('home.hero_badge')}
                </div>
              </motion.div>

              <motion.h1 custom={1} initial="hidden" animate="visible" variants={fadeUp}
                className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.05] mb-6"
                style={{ color: 'var(--aura-text)' }}
              >
                {t('home.hero_title')}{' '}
                <span className="text-primary">
                  {t('home.hero_title_accent')}
                </span>
              </motion.h1>

              <motion.p custom={2} initial="hidden" animate="visible" variants={fadeUp}
                className="text-lg sm:text-xl max-w-xl mb-10 leading-relaxed"
                style={{ color: 'var(--aura-text-secondary)' }}
              >
                {t('home.hero_desc')}
              </motion.p>

              <motion.div custom={3} initial="hidden" animate="visible" variants={fadeUp}
                className={`flex flex-col sm:flex-row items-center gap-3 ${locale === 'ar' ? 'sm:flex-row-reverse' : ''}`}
              >
                {isLoggedIn ? (
                  <Link href="/messages" className="btn-primary h-12 px-8 text-base">
                    {t('common.inbox')}
                    <ArrowRight size={16} className={locale === 'ar' ? 'mr-2 rotate-180 transition-transform' : 'ml-2 transition-transform'} />
                  </Link>
                ) : (
                  <>
                    <Link href="/signup" className="btn-primary h-12 px-8 text-base group">
                      {t('home.hero_cta_signup')}
                      <ArrowRight size={16} className={`transition-transform ${locale === 'ar' ? 'mr-2 rotate-180 group-hover:-translate-x-1' : 'ml-2 group-hover:translate-x-1'}`} />
                    </Link>
                    <Link href="/login" className="btn-secondary h-12 px-8 text-base">
                      {t('home.hero_cta_login')}
                    </Link>
                  </>
                )}
              </motion.div>

              {/* Trust Badges */}
              <motion.div custom={4} initial="hidden" animate="visible" variants={fadeUp}
                className={`flex flex-wrap items-center gap-x-6 gap-y-2 mt-10 ${locale === 'ar' ? 'justify-end' : 'justify-start'}`}
              >
                {[
                  { icon: Lock, text: t('home.trust_badge_encrypted') },
                  { icon: Shield, text: t('home.trust_badge_ai_shield') },
                  { icon: Eye, text: t('home.trust_badge_no_selling') },
                ].map((badge, i) => (
                  <div key={i} className={`flex items-center gap-1.5 text-xs font-medium ${locale === 'ar' ? 'flex-row-reverse' : ''}`} style={{ color: 'var(--aura-text-tertiary)' }}>
                    <badge.icon size={13} style={{ color: 'var(--aura-accent)' }} />
                    {badge.text}
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Visual Content (Message Slider) */}
            <div className="hidden lg:block relative flex-1">
               <MessageSlider />
            </div>

          </div>
        </div>
      </section>

      {/* ═══ Stats ═══ */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {[
              { val: t('home.stats_users_val'), label: t('home.stats_users_label') },
              { val: t('home.stats_messages_val'), label: t('home.stats_messages_label') },
              { val: t('home.stats_countries_val'), label: t('home.stats_countries_label') },
              { val: t('home.stats_uptime_val'), label: t('home.stats_uptime_label') },
            ].map((stat, i) => (
              <div key={i} className="text-center p-5 rounded-xl" style={{ background: 'var(--aura-surface)', border: '1px solid var(--aura-border)' }}>
                <div className="text-2xl font-bold mb-1" style={{ color: 'var(--aura-primary)' }}>{stat.val}</div>
                <div className="text-xs font-medium" style={{ color: 'var(--aura-text-tertiary)' }}>{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══ How It Works ═══ */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: 'var(--aura-text)' }}>{t('home.how_it_works_title')}</h2>
            <p className="text-lg" style={{ color: 'var(--aura-text-secondary)' }}>{t('home.how_it_works_subtitle')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {[
              { id: 1, title: t('home.step_1_title'), desc: t('home.step_1_desc'), color: 'var(--aura-primary)', bg: 'var(--aura-primary-lighter)' },
              { id: 2, title: t('home.step_2_title'), desc: t('home.step_2_desc'), color: '#0891b2', bg: '#effafb' },
              { id: 3, title: t('home.step_3_title'), desc: t('home.step_3_desc'), color: '#7c3aed', bg: '#f5f3ff' },
            ].map((step) => (
              <div key={step.id} className="text-center relative z-10">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 font-bold text-2xl"
                  style={{ background: step.bg, color: step.color }}
                >
                  {step.id}
                </div>
                <h3 className="text-xl font-semibold mb-4" style={{ color: 'var(--aura-text)' }}>{step.title}</h3>
                <p className="leading-relaxed" style={{ color: 'var(--aura-text-secondary)' }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ Trust & Security ═══ */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="rounded-2xl p-8 sm:p-12 relative overflow-hidden"
            style={{ background: 'var(--aura-surface)', border: '1px solid var(--aura-border)' }}
          >
            <div className="grid md:grid-cols-2 gap-10 items-center">
              <div className={locale === 'ar' ? 'text-right' : 'text-left'}>
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-6 ${locale === 'ar' ? 'flex-row-reverse text-right' : ''}`} 
                    style={{ background: '#fef2f2', color: '#dc2626' }}>
                  <Shield size={14} /> {t('home.security_badge')}
                </div>
                <h2 className="text-3xl md:text-5xl font-bold mb-6 leading-tight" style={{ color: 'var(--aura-text)' }}>
                  {t('home.security_title')}
                </h2>
                <p className="text-lg mb-8 leading-relaxed" style={{ color: 'var(--aura-text-secondary)' }}>
                  {t('home.security_desc')}
                </p>
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className={`flex items-center gap-3 ${locale === 'ar' ? 'flex-row-reverse' : ''}`}>
                      <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                        style={{ background: 'var(--aura-accent-soft)', color: 'var(--aura-accent)' }}
                      >
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5L4 7L8 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </div>
                      <span className="text-sm font-medium" style={{ color: 'var(--aura-text)' }}>{t(`home.security_feature_${i}`)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-4">
                {[
                  { icon: Lock, title: t('home.trust_badge_encrypted'), desc: t('home.trust_card_1_desc') },
                  { icon: Zap, title: t('home.trust_badge_ai_shield'), desc: t('home.trust_card_2_desc') },
                  { icon: Users, title: t('home.trust_badge_no_selling'), desc: t('home.trust_card_3_desc') },
                ].map((card, i) => (
                  <motion.div key={i}
                    initial={{ opacity: 0, x: locale === 'ar' ? -20 : 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="p-5 rounded-xl"
                    style={{ background: 'var(--aura-surface-raised)', border: '1px solid var(--aura-border)' }}
                  >
                    <div className={`flex items-start gap-3 ${locale === 'ar' ? 'flex-row-reverse text-right' : 'text-left'}`}>
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: 'var(--aura-primary-soft)', color: 'var(--aura-primary)' }}
                      >
                        <card.icon size={16} />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold mb-1" style={{ color: 'var(--aura-text)' }}>{card.title}</h4>
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--aura-text-secondary)' }}>{card.desc}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ Testimonials ═══ */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: 'var(--aura-text)' }}>{t('home.testimonials_title')}</h2>
            <p className="text-lg" style={{ color: 'var(--aura-text-secondary)' }}>{t('home.testimonials_subtitle')}</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i-1) * 0.1 }}
                className="p-6 rounded-xl"
                style={{ background: 'var(--aura-surface)', border: '1px solid var(--aura-border)' }}
              >
                <div className={`flex gap-0.5 mb-4 ${locale === 'ar' ? 'justify-end' : 'justify-start'}`}>
                  {[...Array(5)].map((_, starIdx) => <Star key={starIdx} size={14} fill="var(--aura-warning)" color="var(--aura-warning)" />)}
                </div>
                <p className={`text-sm leading-relaxed mb-5 italic ${locale === 'ar' ? 'text-right' : 'text-left'}`} style={{ color: 'var(--aura-text)' }}>
                  "{t(`home.testimonial_${i}_quote`)}"
                </p>
                <div className={`flex items-center gap-3 pt-4 ${locale === 'ar' ? 'flex-row-reverse' : ''}`} style={{ borderTop: '1px solid var(--aura-border)' }}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ background: 'var(--aura-primary)' }}
                  >
                    {t(`home.testimonial_${i}_name`)[0]}
                  </div>
                  <div className={locale === 'ar' ? 'text-right' : 'text-left'}>
                    <div className="text-sm font-semibold" style={{ color: 'var(--aura-text)' }}>{t(`home.testimonial_${i}_name`)}</div>
                    <div className="text-xs" style={{ color: 'var(--aura-text-tertiary)' }}>{t(`home.testimonial_${i}_role`)}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold" style={{ color: 'var(--aura-text)' }}>{t('home.faq_title')}</h2>
          </div>

          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <FAQItem 
                key={i}
                question={t(`home.faq_${i}_q`)} 
                answer={t(`home.faq_${i}_a`)} 
              />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ Final CTA ═══ */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="rounded-2xl p-10 sm:p-16 text-center relative overflow-hidden"
            style={{ background: 'var(--aura-primary)', color: 'white' }}
          >
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-80 h-80 rounded-full blur-[80px]" style={{ background: '#fff' }} />
              <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full blur-[80px]" style={{ background: 'var(--aura-accent)' }} />
            </div>
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white leading-tight">
              {t('home.cta_final_title')}
            </h2>
            <p className="text-lg text-white/80 max-w-xl mx-auto mb-10 leading-relaxed">
              {t('home.cta_final_desc')}
            </p>
            <Link href="/signup" className={`inline-flex items-center justify-center gap-2 bg-white text-[var(--aura-primary)] h-14 px-10 rounded-xl font-bold transition-all hover:scale-105 shadow-xl group ${locale === 'ar' ? 'flex-row-reverse' : ''}`}>
              {t('home.cta_final_button')}
              <ArrowRight className={`transition-transform ${locale === 'ar' ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} size={18} />
            </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ Footer ═══ */}
      <footer className="py-12 px-6" style={{ borderTop: '1px solid var(--aura-border)' }}>
        <div className="max-w-5xl mx-auto">
          <div className={`flex flex-col sm:flex-row items-center justify-between gap-6 ${locale === 'ar' ? 'sm:flex-row-reverse' : ''}`}>
            <div className={`flex items-center gap-2 ${locale === 'ar' ? 'flex-row-reverse' : ''}`}>
              <div className="w-7 h-7 rounded-md flex items-center justify-center text-white" style={{ background: 'var(--aura-primary)' }}>
                <Shield size={14} />
              </div>
              <span className="text-sm font-bold uppercase" style={{ color: 'var(--aura-text)' }}>{t('common.saraha_brand')}</span>
            </div>
            <p className="text-sm" style={{ color: 'var(--aura-text-tertiary)' }}>
              {t('home.footer_all_rights')}
            </p>
            <div className={`flex items-center gap-6 mt-4 md:mt-0 ${locale === 'ar' ? 'flex-row-reverse' : ''}`}>
              <a href="#" className="text-sm font-medium hover:opacity-70 transition-opacity" style={{ color: 'var(--aura-text-tertiary)' }}>{t('home.footer_privacy')}</a>
              <a href="#" className="text-sm font-medium hover:opacity-70 transition-opacity" style={{ color: 'var(--aura-text-tertiary)' }}>{t('home.footer_terms')}</a>
              <a href="#" className="text-sm font-medium hover:opacity-70 transition-opacity" style={{ color: 'var(--aura-text-tertiary)' }}>{t('home.footer_safety')}</a>
              
              <div className={`flex items-center gap-2 pr-4 ml-4 border-l ${locale === 'ar' ? 'border-r ml-0 pl-0 border-l-0 mr-4 pr-4' : ''}`} style={{ borderColor: 'var(--aura-border)' }}>
                <button 
                  onClick={() => setLocale('en')}
                  className={`text-xs font-bold ${locale === 'en' ? 'text-[var(--aura-primary)]' : 'text-[var(--aura-text-tertiary)] hover:text-[var(--aura-text)]'}`}
                >
                  EN
                </button>
                <span className="text-[var(--aura-border)] text-xs">|</span>
                <button 
                  onClick={() => setLocale('ar')}
                  className={`text-xs font-bold ${locale === 'ar' ? 'text-[var(--aura-primary)]' : 'text-[var(--aura-text-tertiary)] hover:text-[var(--aura-text)]'}`}
                >
                  AR
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
