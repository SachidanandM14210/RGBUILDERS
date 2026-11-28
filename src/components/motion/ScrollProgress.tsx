import { motion, useScroll, useSpring } from 'framer-motion';

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#F28C28] via-[#F6AE2D] to-[#F28C28] origin-left z-[9999] pointer-events-none shadow-sm shadow-[#F28C28]/40"
      style={{ scaleX }}
    />
  );
}

