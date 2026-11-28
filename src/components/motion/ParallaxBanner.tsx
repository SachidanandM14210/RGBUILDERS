import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

interface ParallaxBannerProps {
  src: string;
  alt: string;
  className?: string;
  speed?: number; // e.g. -30 to 30
  overlayClassName?: string;
  children?: React.ReactNode;
}

export function ParallaxBanner({
  src,
  alt,
  className = 'h-96 sm:h-[480px]',
  speed = 40,
  overlayClassName = 'bg-black/50',
  children
}: ParallaxBannerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start']
  });

  const y = useTransform(scrollYProgress, [0, 1], [-speed, speed]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.08, 1.02]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      {!shouldReduceMotion ? (
        <motion.div
          style={{ y, scale }}
          className="absolute inset-0 w-full h-[120%] -top-[10%]"
        >
          <img
            src={src}
            alt={alt}
            className="w-full h-full object-cover object-center"
            loading="lazy"
          />
        </motion.div>
      ) : (
        <img
          src={src}
          alt={alt}
          className="absolute inset-0 w-full h-full object-cover object-center"
          loading="lazy"
        />
      )}

      {overlayClassName && <div className={`absolute inset-0 ${overlayClassName}`} />}

      {children && (
        <div className="relative z-10 w-full h-full flex flex-col justify-center">
          {children}
        </div>
      )}
    </div>
  );
}

