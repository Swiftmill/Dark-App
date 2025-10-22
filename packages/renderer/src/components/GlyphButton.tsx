import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { pickNextGlyph, revealStep } from '../utils/glyphs';

interface Props {
  glyphs: string[];
  label: string;
  ariaLabel: string;
  rate: number;
  revealRate: number;
  reglyphDelay: number;
  reducedMotion: boolean;
}

const GlyphButton = ({ glyphs, label, ariaLabel, rate, revealRate, reglyphDelay, reducedMotion }: Props) => {
  const [display, setDisplay] = useState(() => (reducedMotion ? label : glyphs[0] ?? label));
  const [index, setIndex] = useState(0);
  const [revealing, setRevealing] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const revealRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reglyphRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      setDisplay(label);
      return;
    }

    const seed = Math.floor(Math.random() * glyphs.length);
    setIndex(seed);
    startCycle(seed);

    return () => {
      stopCycle();
      clearTimeoutSafe(revealRef);
      clearTimeoutSafe(reglyphRef);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rate, reducedMotion, glyphs.join('|')]);

  const clearTimeoutSafe = (ref: React.MutableRefObject<ReturnType<typeof setTimeout> | null>) => {
    if (ref.current) {
      clearTimeout(ref.current);
      ref.current = null;
    }
  };

  const stopCycle = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const startCycle = (seed = 0) => {
    stopCycle();
    intervalRef.current = setInterval(() => {
      setIndex((prev) => {
        const next = pickNextGlyph(prev, glyphs.length, seed);
        setDisplay(glyphs[next] ?? label);
        return next;
      });
    }, Math.max(rate, 1));
  };

  const beginReveal = () => {
    if (reducedMotion) return;
    stopCycle();
    clearTimeoutSafe(revealRef);
    clearTimeoutSafe(reglyphRef);
    setRevealing(true);

    const step = (current: string) => {
      const { complete, next } = revealStep(current, label);
      setDisplay(next);
      if (!complete) {
        revealRef.current = setTimeout(() => step(next), Math.max(revealRate, 1));
      } else {
        reglyphRef.current = setTimeout(() => {
          setRevealing(false);
          startCycle();
        }, reglyphDelay);
      }
    };

    step(display.padEnd(label.length, ' '));
  };

  return (
    <button
      className={clsx('glyph-button', { revealing })}
      aria-label={ariaLabel}
      onMouseEnter={beginReveal}
      onFocus={beginReveal}
      onMouseLeave={() => {
        if (reducedMotion) return;
        if (!revealing) startCycle();
      }}
      onBlur={() => {
        if (reducedMotion) return;
        if (!revealing) startCycle();
      }}
    >
      {display}
    </button>
  );
};

export default GlyphButton;
