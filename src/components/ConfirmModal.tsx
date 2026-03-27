'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { useTranslation } from '@/context/LanguageContext';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

export default function ConfirmModal({ 
  isOpen, 
  title, 
  message, 
  onConfirm, 
  onCancel, 
  confirmText, 
  cancelText, 
  type = 'danger' 
}: ConfirmModalProps) {
  const { t } = useTranslation();
  const cText = confirmText || t('common.delete');
  const cnText = cancelText || t('common.cancel');
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
            onClick={onCancel}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="fixed z-50 w-full max-w-sm p-6 rounded-xl left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ background: 'var(--aura-surface)', border: '1px solid var(--aura-border)', boxShadow: 'var(--aura-shadow-xl)' }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'var(--aura-danger-soft)', color: 'var(--aura-danger)' }}>
                  <AlertTriangle size={18} />
                </div>
                <h3 className="text-base font-semibold" style={{ color: 'var(--aura-text)' }}>{title}</h3>
              </div>
              <button onClick={onCancel} className="p-1 rounded-md" style={{ color: 'var(--aura-text-tertiary)' }}>
                <X size={16} />
              </button>
            </div>
            <p className="text-sm leading-relaxed mb-6 ms-12" style={{ color: 'var(--aura-text-secondary)' }}>{message}</p>
            <div className="flex gap-2 justify-end">
              <button onClick={onCancel} className="btn-secondary text-sm h-9 px-4">{cnText}</button>
              <button onClick={onConfirm} className="btn-danger text-sm h-9 px-4">{cText}</button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
