import React from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

interface ScrollDownIndicatorProps {
  targetId?: string;
  label?: string;
  className?: string;
  onClick?: () => void;
}

export function ScrollDownIndicator({
  targetId,
  label = 'SCROLL TO EXPLORE',
  className = '',
  onClick
}: ScrollDownIndicatorProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onClick) {
      onClick();
      return;
    }
    if (targetId) {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    // Default scroll down by one viewport height
    window.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' });
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.6 }}
      whileHover={{ y: 3 }}
      className={`group cursor-pointer focus:outline-none flex flex-col items-center gap-2.5 transition-all select-none ${className}`}
      aria-label="Scroll to explore page content"
    >
      {/* Label with pulsing radar indicator */}
      <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10 group-hover:border-[#F28C28]/60 transition-colors shadow-lg">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F28C28] opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F28C28]" />
        </span>
        <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-zinc-300 group-hover:text-white transition-colors">
          {label}
        </span>
      </div>

      {/* Luxury Glass Mouse Pill */}
      <div className="relative w-6 h-11 rounded-full border-2 border-white/25 group-hover:border-[#F28C28] bg-black/30 backdrop-blur-md flex items-start justify-center p-1.5 transition-colors shadow-[0_0_15px_rgba(0,0,0,0.5)] group-hover:shadow-[0_0_20px_rgba(242,140,40,0.35)]">
        {/* Animated gliding wheel / drop dot */}
        <motion.div
          animate={{
            y: [0, 16, 0],
            opacity: [1, 0.2, 1],
            scaleY: [1, 1.3, 1]
          }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          className="w-1.5 h-2.5 rounded-full bg-[#F28C28] shadow-[0_0_8px_#F28C28]"
        />

        {/* Subtle center guide track line */}
        <div className="absolute top-2 bottom-2 w-[1px] bg-white/10 pointer-events-none" />
      </div>

      {/* Cascading Double Chevron Ripple */}
      <div className="flex flex-col items-center -space-y-2 text-[#F28C28]">
        <motion.div
          animate={{
            y: [0, 5, 0],
            opacity: [0.3, 1, 0.3]
          }}
          transition={{
            duration: 1.6,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        >
          <ChevronDown className="w-4 h-4" />
        </motion.div>
        <motion.div
          animate={{
            y: [0, 5, 0],
            opacity: [0.1, 0.7, 0.1]
          }}
          transition={{
            duration: 1.6,
            repeat: Infinity,
            delay: 0.2,
            ease: 'easeInOut'
          }}
        >
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </div>
    </motion.button>
  );
}
