import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

interface Props {
  onClick: () => void;
  cue: string | null;
  prefersReducedMotion: boolean;
}

const glitchVariants = {
  initial: { opacity: 0, y: 20 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
};

const TitleGlitch = ({ onClick, cue, prefersReducedMotion }: Props) => {
  const [glitch, setGlitch] = useState(false);
  const halo = useMemo(
    () => ({
      textShadow: glitch
        ? '0 0 12px rgba(246,200,76,0.45), 0 0 42px rgba(158,107,16,0.6)'
        : '0 0 6px rgba(246,200,76,0.3)'
    }),
    [glitch]
  );

  useEffect(() => {
    if (cue === 'title.glitch' && !prefersReducedMotion) {
      setGlitch(true);
      const id = setTimeout(() => setGlitch(false), 1600);
      return () => clearTimeout(id);
    }
  }, [cue, prefersReducedMotion]);

  return (
    <motion.h1
      className="title-main"
      variants={glitchVariants}
      initial="initial"
      animate="enter"
      style={halo}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick();
        }
      }}
    >
      THE DARK <span className="gold">TRIAD</span>
    </motion.h1>
  );
};

export default TitleGlitch;
