'use client';

import { motion, AnimatePresence } from 'framer-motion';
import CourseBar from './CourseBar';
import { ProgressProvider } from '@/components/providers/ProgressProvider';
import ReadingSettingsSync from '@/components/providers/ReadingSettingsSync';
import XPToast from '@/components/gamification/XPToast';
import FieroOverlay from '@/components/gamification/FieroOverlay';
import SessionNudge from '@/components/gamification/SessionNudge';
import FocusModeToggle from '@/components/layout/FocusModeToggle';
import { useSessionStore } from '@/stores/useSessionStore';
import { useIdleChrome } from '@/hooks/useIdleChrome';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import CommandBar from '@/components/layout/CommandBar';

interface AppShellProps {
  children: React.ReactNode;
}

const CHROME_SPRING = { type: 'spring' as const, stiffness: 380, damping: 32, mass: 0.9 };

/**
 * The course shell, after a Eureka class: one bar across the top with the
 * course's tools, and the page under it. No sidebar.
 */
export default function AppShell({ children }: AppShellProps) {
  const focusModeActive = useSessionStore((s) => s.focusModeActive);
  const { visible: chromeVisible } = useIdleChrome();
  useKeyboardShortcuts();

  // Chrome is shown when: focus mode off AND (auto-hide off OR user active)
  const showChrome = !focusModeActive && chromeVisible;

  return (
    <ProgressProvider>
      <ReadingSettingsSync />
      <div className="eureka-active flex flex-col h-[100dvh] overflow-hidden bg-white">
        <AnimatePresence initial={false}>
          {showChrome && (
            <motion.div
              key="coursebar"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8, pointerEvents: 'none' }}
              transition={CHROME_SPRING}
              className="shrink-0"
            >
              <CourseBar />
            </motion.div>
          )}
        </AnimatePresence>

        <main id="course-main" className="flex-1 overflow-y-auto h-full">
          {children}
        </main>

        {/* Focus mode toggle — always visible */}
        <FocusModeToggle />

        {/* Command bar (⌘K) */}
        <CommandBar />

        {/* Gamification overlays */}
        <XPToast />
        <FieroOverlay />
        <SessionNudge />
      </div>
    </ProgressProvider>
  );
}
