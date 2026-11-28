import { useState, useEffect, useRef } from 'react';
import { useInView } from 'framer-motion';

interface AnimatedCounterProps {
  value: string | number;
  duration?: number;
  className?: string;
}

export function AnimatedCounter({
  value,
  duration = 1.8,
  className = ''
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const [displayValue, setDisplayValue] = useState<string>('0');

  useEffect(() => {
    if (!isInView) return;

    const rawStr = String(value);
    // Extract numerical part (including commas)
    const match = rawStr.match(/[\d,.]+/);
    if (!match) {
      setDisplayValue(rawStr);
      return;
    }

    const numStr = match[0].replace(/,/g, '');
    const targetNum = parseFloat(numStr);
    const prefix = rawStr.slice(0, match.index);
    const suffix = rawStr.slice((match.index || 0) + match[0].length);

    if (isNaN(targetNum)) {
      setDisplayValue(rawStr);
      return;
    }

    const startTime = performance.now();
    const durationMs = duration * 1000;

    let animationFrameId: number;

    const updateCounter = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / durationMs, 1);

      // Ease out expo curve for luxury feel
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const currentVal = targetNum * easeProgress;

      let formattedNumber: string;
      if (Number.isInteger(targetNum)) {
        formattedNumber = Math.round(currentVal).toLocaleString();
      } else {
        formattedNumber = currentVal.toFixed(1);
      }

      setDisplayValue(`${prefix}${formattedNumber}${suffix}`);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(updateCounter);
      } else {
        setDisplayValue(rawStr);
      }
    };

    animationFrameId = requestAnimationFrame(updateCounter);

    return () => cancelAnimationFrame(animationFrameId);
  }, [isInView, value, duration]);

  return (
    <span ref={ref} className={className}>
      {displayValue}
    </span>
  );
}

