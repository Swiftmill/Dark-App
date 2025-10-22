import '@testing-library/jest-dom/vitest';

const FALLBACK_BACKGROUND =
  "data:image/svg+xml;utf8," +
  encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'><linearGradient id='grad' x1='0%' x2='100%' y1='0%' y2='100%'><stop offset='0%' stop-color='#111'/><stop offset='100%' stop-color='#050509'/></linearGradient><rect width='10' height='10' fill='url(#grad)'/></svg>");

declare global {
  interface Window {
    api: {
      background: {
        swap: () => Promise<string | null>;
        set: (items: string[]) => Promise<string | null>;
        current: () => Promise<string | null>;
        onChange: (callback: (path: string) => void) => () => void;
      };
      glyphs: {
        onRate: (callback: (rate: number) => void) => () => void;
        onData: (callback: (data: any) => void) => () => void;
      };
      system: {
        getVersion: () => Promise<string>;
      };
      assets: {
        getLogo: () => Promise<string | null>;
      };
      timeline: {
        load: (payload: any) => Promise<any>;
      };
    };
  }
}

beforeAll(() => {
  if (!window.matchMedia) {
    window.matchMedia = () => ({
      matches: false,
      addEventListener: () => void 0,
      removeEventListener: () => void 0,
      media: '',
      onchange: null,
      dispatchEvent: () => true
    }) as unknown as typeof window.matchMedia;
  }

  window.api = {
    background: {
      swap: async () => FALLBACK_BACKGROUND,
      set: async () => FALLBACK_BACKGROUND,
      current: async () => FALLBACK_BACKGROUND,
      onChange: () => () => void 0
    },
    glyphs: {
      onRate: () => () => void 0,
      onData: () => () => void 0
    },
    system: {
      getVersion: async () => 'test'
    },
    assets: {
      getLogo: async () => null
    },
    timeline: {
      load: async (payload: any) => payload
    }
  };
});
