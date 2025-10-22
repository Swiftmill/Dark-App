export const pickNextGlyph = (currentIndex: number, total: number, seed: number): number => {
  if (total <= 0) return 0;
  const offset = (seed + Date.now()) % total;
  return (currentIndex + 1 + offset) % total;
};

export const revealStep = (current: string, target: string): { next: string; complete: boolean } => {
  const normalizedCurrent = current.padEnd(target.length, ' ');
  const chars = normalizedCurrent.split('');
  let updated = false;

  for (let i = 0; i < target.length; i += 1) {
    if (chars[i] !== target[i]) {
      chars[i] = target[i];
      updated = true;
      break;
    }
  }

  return {
    next: chars.join(''),
    complete: !updated
  };
};
