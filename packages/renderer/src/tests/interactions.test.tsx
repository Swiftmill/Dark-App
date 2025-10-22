import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import GlyphButton from '../components/GlyphButton';
import TitleGlitch from '../components/TitleGlitch';

vi.useFakeTimers();

describe('GlyphButton interactions', () => {
  it('reveals text progressively on hover', () => {
    render(
      <GlyphButton
        glyphs={['AAA', 'BBB']}
        label="REAL"
        ariaLabel="REAL"
        rate={50}
        revealRate={10}
        reglyphDelay={100}
        reducedMotion={false}
      />
    );

    const button = screen.getByRole('button');
    fireEvent.mouseEnter(button);
    vi.runAllTimers();

    expect(button).toHaveTextContent('REAL');
  });
});

describe('TitleGlitch', () => {
  it('invokes click handler on activation', () => {
    const handler = vi.fn();
    render(<TitleGlitch onClick={handler} cue={null} prefersReducedMotion={false} />);

    const title = screen.getByRole('button');
    fireEvent.click(title);

    expect(handler).toHaveBeenCalledTimes(1);
  });
});
