import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface RevealProps {
  children: React.ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right' | 'zoom' | 'none';
  delay?: number;
  duration?: number;
  className?: string;
  distance?: number;
  viewportMargin?: string;
}

export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.65,
  className = '',
  distance = 30,
  viewportMargin = '-40px'
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  let initial: { opacity: number; x?: number; y?: number; scale?: number } = { opacity: 0 };

  switch (direction) {
    case 'up':
      initial = { opacity: 0, y: distance };
      break;
    case 'down':
      initial = { opacity: 0, y: -distance };
      break;
    case 'left':
      initial = { opacity: 0, x: distance };
      break;
    case 'right':
      initial = { opacity: 0, x: -distance };
      break;
    case 'zoom':
      initial = { opacity: 0, scale: 0.94 };
      break;
    case 'none':
    default:
      initial = { opacity: 0 };
      break;
  }

  return (
    <motion.div
      initial={initial}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, margin: viewportMargin as any }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1] // Custom easeOutCubic
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Container for staggering multiple list / grid items
interface StaggerContainerProps {
  children: React.ReactNode;
  staggerDelay?: number;
  className?: string;
  viewportMargin?: string;
}

export function StaggerContainer({
  children,
  staggerDelay = 0.1,
  className = '',
  viewportMargin = '-40px'
}: StaggerContainerProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: viewportMargin as any }}
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: staggerDelay
          }
        }
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Item inside StaggerContainer
interface StaggerItemProps {
  children: React.ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right' | 'zoom';
  className?: string;
}

export function StaggerItem({
  children,
  direction = 'up',
  className = ''
}: StaggerItemProps) {
  let hiddenVariant: any = { opacity: 0, y: 25 };

  if (direction === 'left') hiddenVariant = { opacity: 0, x: 25 };
  if (direction === 'right') hiddenVariant = { opacity: 0, x: -25 };
  if (direction === 'down') hiddenVariant = { opacity: 0, y: -25 };
  if (direction === 'zoom') hiddenVariant = { opacity: 0, scale: 0.92 };

  return (
    <motion.div
      variants={{
        hidden: hiddenVariant,
        show: {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          transition: {
            duration: 0.55,
            ease: [0.22, 1, 0.36, 1]
          }
        }
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

