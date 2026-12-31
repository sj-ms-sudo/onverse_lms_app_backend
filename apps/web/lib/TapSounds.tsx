'use client';
import { useEffect } from 'react';
import { play } from './sound';

/** One listener for the whole app, so every button and link clicks without extra code. */
export function TapSounds() {
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const el = (e.target as Element).closest('button, a, label.row');
      // A tap on a quiz option also fires a second click on its hidden radio; that one does not match.
      if (el && !el.matches(':disabled')) play('tap');
    };
    document.addEventListener('click', click, true);
    return () => document.removeEventListener('click', click, true);
  }, []);
  return null;
}
