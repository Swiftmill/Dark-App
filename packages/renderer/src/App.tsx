import { useCallback, useEffect, useMemo, useState } from 'react';
import HeroVideo, { TimelineCue } from '@components/HeroVideo';
import TitleGlitch from '@components/TitleGlitch';
import CenterLines from '@components/CenterLines';
import GlyphButton from '@components/GlyphButton';
import NavBar from '@components/NavBar';
import DebugOverlay from '@components/DebugOverlay';
import Intro from '@sections/Intro';
import Library from '@sections/Library';
import Board from '@sections/Board';
import Tributes from '@sections/Tributes';
import Contact from '@sections/Contact';
import glyphsSeed from '@data/glyphs.json';
import sections from '@data/sections.json';
import timelineSeed from '@data/timeline.json';
import { DEFAULT_CONFIG } from '@data/config';

const createSvgDataUri = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

const FALLBACK_BACKGROUNDS = [
  createSvgDataUri(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1920 1080'><defs><radialGradient id='g0' cx='50%' cy='40%' r='75%'><stop offset='0%' stop-color='#1a1a1d'/><stop offset='60%' stop-color='#09090c'/><stop offset='100%' stop-color='#010102'/></radialGradient><linearGradient id='g1' x1='0%' x2='100%' y1='0%' y2='100%'><stop offset='0%' stop-color='#3a2a0c' stop-opacity='0.35'/><stop offset='100%' stop-color='#040205' stop-opacity='0.9'/></linearGradient></defs><rect width='1920' height='1080' fill='url(#g0)'/><rect width='1920' height='1080' fill='url(#g1)'/></svg>"
  ),
  createSvgDataUri(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1920 1080'><defs><radialGradient id='g2' cx='30%' cy='35%' r='80%'><stop offset='0%' stop-color='#231b3a'/><stop offset='65%' stop-color='#080810'/><stop offset='100%' stop-color='#020203'/></radialGradient><linearGradient id='g3' x1='0%' x2='100%' y1='100%' y2='0%'><stop offset='0%' stop-color='#0a0a16'/><stop offset='100%' stop-color='#2f1509' stop-opacity='0.55'/></linearGradient></defs><rect width='1920' height='1080' fill='url(#g2)'/><rect width='1920' height='1080' fill='url(#g3)'/></svg>"
  ),
  createSvgDataUri(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1920 1080'><defs><linearGradient id='g4' x1='10%' x2='90%' y1='0%' y2='100%'><stop offset='0%' stop-color='#140f28'/><stop offset='45%' stop-color='#05050b'/><stop offset='100%' stop-color='#201308'/></linearGradient><radialGradient id='g5' cx='75%' cy='25%' r='65%'><stop offset='0%' stop-color='#2a1a09' stop-opacity='0.5'/><stop offset='70%' stop-color='#040204' stop-opacity='0.9'/></radialGradient></defs><rect width='1920' height='1080' fill='url(#g4)'/><rect width='1920' height='1080' fill='url(#g5)'/></svg>"
  )
];

const FALLBACK_IMAGE = FALLBACK_BACKGROUNDS[0];
const DEFAULT_LOGO = createSvgDataUri(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 240'><defs><linearGradient id='tri' x1='0%' x2='100%' y1='0%' y2='100%'><stop offset='0%' stop-color='#f6c84c'/><stop offset='100%' stop-color='#9e6b10'/></linearGradient></defs><rect width='240' height='240' fill='rgba(5,4,6,0.92)'/><path d='M120 32L204 196H36L120 32Z' fill='none' stroke='url(#tri)' stroke-width='10'/><path d='M120 68L172 172H68L120 68Z' fill='none' stroke='rgba(246,200,76,0.4)' stroke-width='6'/></svg>"
);
const BACKGROUND_CANDIDATES = [...FALLBACK_BACKGROUNDS];

const toFileUrl = (input: string | null): string | null => {
  if (!input) return null;
  if (input.startsWith('data:')) return input;
  if (/^[a-zA-Z]+:\/\//.test(input)) {
    return input;
  }
  if (/^[a-zA-Z]:\\/.test(input)) {
    const normalized = input.replace(/\\/g, '/');
    return `file:///${encodeURI(normalized)}`;
  }
  if (input.startsWith('/')) {
    return `file://${encodeURI(input)}`;
  }
  return input;
};

const App = () => {
  const [background, setBackground] = useState<string | null>(FALLBACK_IMAGE);
  const [timeline, setTimeline] = useState<TimelineCue[]>([]);
  const [lastCue, setLastCue] = useState<string | null>(null);
  const [timecode, setTimecode] = useState(0);
  const [debugVisible, setDebugVisible] = useState(false);
  const [version, setVersion] = useState('dev');
  const [glyphs, setGlyphs] = useState(() => glyphsSeed);
  const [glyphRate, setGlyphRate] = useState(DEFAULT_CONFIG.glyphRateMs);
  const [logo, setLogo] = useState(DEFAULT_LOGO);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const glyphRevealRate = DEFAULT_CONFIG.glyphRevealRateMs;
  const reglyphDelay = DEFAULT_CONFIG.glyphReglyphDelayMs;

  const normalizedBackground = useMemo(() => toFileUrl(background), [background]);

  const handleCue = useCallback((cue: TimelineCue) => {
    setLastCue(cue.action);
  }, []);

  const syncBackground = useCallback(async () => {
    const current = await window.api.background.current();
    if (current) {
      setBackground(current);
    }
  }, []);

  useEffect(() => {
    const applyMediaPreference = () => {
      const query = window.matchMedia('(prefers-reduced-motion: reduce)');
      setPrefersReducedMotion(query.matches);
      const handler = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
      if (typeof query.addEventListener === 'function') {
        query.addEventListener('change', handler);
        return () => query.removeEventListener('change', handler);
      }
      // Fallback for legacy implementations
      // @ts-expect-error
      query.addListener?.(handler);
      return () => {
        // @ts-expect-error
        query.removeListener?.(handler);
      };
    };

    return applyMediaPreference();
  }, []);

  useEffect(() => {
    const disposeBackground = window.api.background.onChange((path) => setBackground(path || FALLBACK_IMAGE));
    void (async () => {
      try {
        await window.api.background.set(BACKGROUND_CANDIDATES);
      } catch (error) {
        console.error('Unable to set default backgrounds', error);
      }
      await syncBackground();
      setBackground((prev) => prev ?? FALLBACK_IMAGE);
    })();

    void window.api.system.getVersion().then(setVersion);

    void window.api.assets.getLogo().then((candidate) => {
      if (candidate) {
        const url = toFileUrl(candidate);
        if (url) setLogo(url);
      }
    });

    const disposeRate = window.api.glyphs.onRate((rate) => setGlyphRate(rate));
    const disposeData = window.api.glyphs.onData((data) => setGlyphs(data));

    window.api.timeline
      .load(timelineSeed)
      .then((validated) => setTimeline(validated))
      .catch((error) => console.error('Timeline validation failed', error));

    const keyHandler = (event: KeyboardEvent) => {
      if (event.key === 'F2') {
        setDebugVisible((visible) => !visible);
      }
    };

    window.addEventListener('keydown', keyHandler);

    return () => {
      disposeBackground();
      disposeRate();
      disposeData();
      window.removeEventListener('keydown', keyHandler);
    };
  }, [syncBackground]);

  const handleTitleClick = async () => {
    const next = await window.api.background.swap();
    if (next) {
      setBackground(next);
    }
  };

  const glyphButtons = useMemo(() => glyphs.filter((glyph) => glyph.glyphs.length > 0), [glyphs]);

  return (
    <>
      <NavBar />
      <HeroVideo
        source={normalizedBackground}
        fallback={FALLBACK_IMAGE}
        logoSrc={logo}
        timeline={timeline}
        onCue={handleCue}
        onTime={setTimecode}
        prefersReducedMotion={prefersReducedMotion}
      >
        <CenterLines />
        <TitleGlitch onClick={handleTitleClick} cue={lastCue} prefersReducedMotion={prefersReducedMotion} />
        <p className="subtitle">SYNERGIE OCCULTE • RYTHME SYNCHRONISÉ • GLYPHES VIVANTS</p>
        <div className="glyph-bar">
          {glyphButtons.map((glyph) => (
            <GlyphButton
              key={glyph.id}
              glyphs={glyph.glyphs}
              label={glyph.real}
              ariaLabel={glyph.real}
              rate={glyphRate}
              revealRate={glyphRevealRate}
              reglyphDelay={reglyphDelay}
              reducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </HeroVideo>
      {sections.map((section) => {
        if (section.id === 'intro') {
          return <Intro key={section.id} title={section.title} body={section.body} />;
        }
        if (section.id === 'library') {
          return <Library key={section.id} title={section.title} body={section.body} />;
        }
        if (section.id === 'board') {
          return <Board key={section.id} title={section.title} body={section.body} />;
        }
        if (section.id === 'tributes') {
          return <Tributes key={section.id} title={section.title} body={section.body} />;
        }
        if (section.id === 'contact') {
          return <Contact key={section.id} title={section.title} body={section.body} />;
        }
        return null;
      })}
      <DebugOverlay
        visible={debugVisible}
        timecode={timecode}
        lastCue={lastCue}
        onResync={() => {
          void syncBackground();
          setTimecode(0);
          setLastCue(null);
        }}
        version={version}
      />
    </>
  );
};

export default App;
