'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { IconArrowUp } from '@tabler/icons-react';

const SHOW_AFTER_PX = 350;

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => setIsVisible(window.scrollY > SHOW_AFTER_PX);

    // Covers reloads where the browser restores a scrolled position
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    // 'instant' overrides the CSS smooth scrolling set on <html>
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          // Sits above the mobile dock ball and the wide desktop dock; drops to the corner once there is room
          className="fixed bottom-24 right-[30px] z-30 md:right-6 xl:bottom-6"
        >
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll to top"
            title="Scroll to top"
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-rose-500/40 bg-[#0e1320]/80 text-rose-300 shadow-[0_10px_30px_rgba(0,0,0,0.8)] backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-rose-500/70 hover:bg-rose-500/25 hover:shadow-[0_0_18px_rgba(244,63,94,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
          >
            <IconArrowUp size={20} stroke={1.75} aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
