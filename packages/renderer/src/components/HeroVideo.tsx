import { PropsWithChildren, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type TimelineCue = {
  t: number;
  action: string;
};

interface Props {
  source: string | null;
  fallback: string;
  logoSrc: string;
  timeline: TimelineCue[];
  onCue: (cue: TimelineCue) => void;
  onTime?: (time: number) => void;
  onReady?: () => void;
  prefersReducedMotion: boolean;
}

const isVideo = (src: string | null): boolean => Boolean(src && src.match(/\.(mp4|webm|mov|m4v)$/i));

const HeroVideo = ({
  source,
  fallback,
  logoSrc,
  timeline,
  onCue,
  onTime,
  onReady,
  prefersReducedMotion,
  children
}: PropsWithChildren<Props>) => {
  const [active, setActive] = useState<string>(source ?? fallback);
  const [previous, setPrevious] = useState<string | null>(null);
  const [useFallback, setUseFallback] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const next = source ?? fallback;
    if (next !== active) {
      setPrevious(active);
      setActive(next);
      setUseFallback(false);
    }
  }, [source, fallback, active]);

  useEffect(() => {
    if (!prefersReducedMotion && isVideo(source)) {
      const video = videoRef.current;
      if (!video) return;
      let cancelled = false;
      let cueIndex = 0;
      const sorted = [...timeline].sort((a, b) => a.t - b.t);

      const triggerCues = (time: number) => {
        while (cueIndex < sorted.length && time >= sorted[cueIndex].t) {
          onCue(sorted[cueIndex]);
          cueIndex += 1;
        }
      };

      const handleFrame = (_now: number, metadata?: VideoFrameCallbackMetadata) => {
        if (cancelled || !video) return;
        const mediaTime = metadata?.mediaTime ?? video.currentTime;
        onTime?.(mediaTime);
        triggerCues(mediaTime);
        (video as any).requestVideoFrameCallback?.(handleFrame);
      };

      if (typeof (video as any).requestVideoFrameCallback === 'function') {
        (video as any).requestVideoFrameCallback(handleFrame);
        return () => {
          cancelled = true;
        };
      }

      const fallbackHandler = () => {
        const time = video.currentTime;
        onTime?.(time);
        triggerCues(time);
      };
      video.addEventListener('timeupdate', fallbackHandler);
      return () => {
        video.removeEventListener('timeupdate', fallbackHandler);
      };
    }
    if (!source || !isVideo(source)) {
      onTime?.(0);
      onCue({ t: 0, action: 'hero.enter' });
    }
  }, [source, timeline, onCue, prefersReducedMotion, onTime]);

  useEffect(() => {
    if (prefersReducedMotion) {
      onTime?.(0);
      onCue({ t: 0, action: 'hero.enter' });
    }
  }, [prefersReducedMotion, onCue, onTime]);

  const handleVideoReady = () => {
    onReady?.();
    if (!prefersReducedMotion) {
      videoRef.current?.play().catch(() => {
        setUseFallback(true);
      });
    }
  };

  const renderMedia = (src: string | null) => {
    const displaySrc = src ?? fallback;
    if (!displaySrc) return null;
    const shouldUseVideo = !prefersReducedMotion && !useFallback && src !== null && isVideo(src);
    if (!shouldUseVideo) {
      return <img className="hero-image" src={prefersReducedMotion || useFallback ? fallback : displaySrc} alt="Hero background" />;
    }

    return (
      <video
        key={src}
        className="hero-video"
        ref={videoRef}
        src={displaySrc}
        muted
        loop
        playsInline
        preload="auto"
        onCanPlay={handleVideoReady}
        onError={() => setUseFallback(true)}
      />
    );
  };

  return (
    <div className="hero-container">
      <AnimatePresence>
        {active && (
          <motion.div
            key={active}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            style={{ position: 'absolute', inset: 0 }}
          >
            {renderMedia(active)}
          </motion.div>
        )}
        {previous && previous !== active && (
          <motion.div
            key={previous}
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
            style={{ position: 'absolute', inset: 0 }}
          >
            {renderMedia(previous)}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="hero-overlay" />
      <div className="hero-content">
        <img className="logo-triangle" src={logoSrc} alt="Triangle logo" />
        {children}
      </div>
    </div>
  );
};

export default HeroVideo;
