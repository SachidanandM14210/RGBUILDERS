import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function PageLoader() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Only show the cinematic intro once per session, or if fresh visit
    const hasSeenIntro = sessionStorage.getItem('rg_has_seen_intro');
    if (hasSeenIntro) {
      setLoading(false);
      return;
    }

    const timer = setTimeout(() => {
      setLoading(false);
      sessionStorage.setItem('rg_has_seen_intro', 'true');
    }, 1100);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key="page-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[10000] bg-[#101010] flex flex-col items-center justify-center pointer-events-none select-none overflow-hidden"
        >
          {/* Subtle architectural grid pattern */}
          <div className="absolute inset-0 bg-grid-dark opacity-20" />
          
          {/* Glowing ambient background orb */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1.2, opacity: 0.15 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="absolute w-96 h-96 rounded-full bg-[#F28C28] blur-3xl pointer-events-none"
          />

          <div className="relative z-10 flex flex-col items-center text-center px-4">
            {/* Monogram emblem */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="w-16 h-16 rounded-2xl bg-[#171717] border border-white/20 flex items-center justify-center font-heading font-black text-3xl text-white mb-6 shadow-2xl relative"
            >
              R<span className="text-[#F28C28]">G</span>
              <div className="absolute -inset-1 rounded-2xl border border-[#F28C28]/30 -z-10 animate-ping opacity-30" />
            </motion.div>

            {/* Brand Title */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="font-heading font-extrabold text-xl sm:text-2xl text-white tracking-wider uppercase mb-1"
            >
              RG <span className="text-[#F28C28]">BUILDERS</span>
            </motion.div>

            {/* Subtitle */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.35 }}
              className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-zinc-400 mb-8"
            >
              Engineers &middot; Contractors &middot; Architects
            </motion.div>

            {/* High-tech charging line */}
            <div className="w-48 sm:w-60 h-[2px] bg-zinc-800 rounded-full overflow-hidden relative">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{
                  repeat: Infinity,
                  duration: 0.9,
                  ease: 'easeInOut',
                }}
                className="w-1/2 h-full bg-gradient-to-r from-transparent via-[#F28C28] to-transparent"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

