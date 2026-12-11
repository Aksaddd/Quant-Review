'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import CourseTree from './CourseTree';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Slide-in left drawer for mobile/tablet — hosts the full course tree
 * (the full course tree, opened from Contents). Tap-outside closes; Escape
 * closes; body scroll is locked while open.
 */
export default function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  // Lock body scroll while open + close on Escape
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Scrim */}
          <motion.div
            key="drawer-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(0,0,0,0.4)' }}
            onClick={onClose}
            aria-hidden
          />

          {/* Drawer panel */}
          <motion.aside
            key="drawer-panel"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36, mass: 0.9 }}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="fixed top-0 bottom-0 left-0 z-50 flex flex-col w-[86vw] max-w-[340px]"
            style={{
              background: '#f5f5f7',
              borderRight: '0.5px solid rgba(0,0,0,0.06)',
              boxShadow: '8px 0 32px -12px rgba(0,0,0,0.25)',
              paddingTop: 'env(safe-area-inset-top, 0)',
              paddingBottom: 'env(safe-area-inset-bottom, 0)',
            }}
          >
            {/* Drawer header — brand + close */}
            <div
              className="px-4 py-3 flex items-center justify-between shrink-0"
              style={{ borderBottom: '0.5px solid rgba(0,0,0,0.06)' }}
            >
              <Link href="/dashboard" onClick={onClose} className="flex flex-col gap-1">
                <span className="eu-wordmark" style={{ fontSize: 24 }}>Quant Review</span>
                <span className="text-[12px] font-semibold text-[#86868b] tracking-tight">Contents</span>
              </Link>
              <button
                onClick={onClose}
                aria-label="Close menu"
                className="w-11 h-11 -mr-2 flex items-center justify-center rounded-full text-[#6e6e73] hover:text-[#1d1d1f] hover:bg-[#f2f2f5] transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Nav body — same component as desktop */}
            <div className="flex-1 overflow-hidden">
              <CourseTree onNavigate={onClose} hideBrand />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
