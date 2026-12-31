// Sounds are made in code with Web Audio, so there are no audio files to ship or license.
import { api } from './api';
import type { Dashboard } from './types';

const KEY = 'sound';

/** [frequency in Hz, start in seconds, length in seconds] */
type Note = [number, number, number];
const SOUNDS = {
  tap: { wave: 'sine', volume: 0.06, notes: [[660, 0, 0.05]] },
  correct: { wave: 'triangle', volume: 0.18, notes: [[660, 0, 0.12], [988, 0.1, 0.22]] },
  wrong: { wave: 'sine', volume: 0.18, notes: [[277, 0, 0.14], [208, 0.13, 0.24]] },
  pass: { wave: 'triangle', volume: 0.18, notes: [[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.3]] },
  finish: { wave: 'triangle', volume: 0.18, notes: [[523, 0, 0.12], [659, 0.11, 0.12], [784, 0.22, 0.12], [1047, 0.33, 0.45]] },
  goal: { wave: 'triangle', volume: 0.16, notes: [[784, 0, 0.1], [988, 0.09, 0.1], [1175, 0.18, 0.1], [1568, 0.3, 0.5], [1175, 0.3, 0.5]] },
} satisfies Record<string, { wave: OscillatorType; volume: number; notes: Note[] }>;

export const soundOn = () => localStorage.getItem(KEY) !== 'off';
export const setSound = (on: boolean) => localStorage.setItem(KEY, on ? 'on' : 'off');

let audio: AudioContext | undefined;

export function play(name: keyof typeof SOUNDS) {
  if (!soundOn() || document.hidden) return;
  try {
    audio ??= new AudioContext();
    if (audio.state !== 'running') void audio.resume();
    const { wave, volume, notes } = SOUNDS[name];
    for (const [frequency, start, length] of notes) {
      const at = audio.currentTime + start;
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      tone.type = wave;
      tone.frequency.value = frequency;
      // A short fade in and out stops the clicks a bare tone makes.
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(volume, at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      tone.connect(gain).connect(audio.destination);
      tone.start(at);
      tone.stop(at + length);
    }
  } catch { /* a phone without audio must still work */ }
}

/** Plays once a day, when today's XP first reaches the goal. Call it after anything that earns XP. */
export async function celebrateGoal() {
  try {
    const d = await api<Dashboard>('/learn/dashboard');
    const today = new Date().toDateString();
    if (d.todayXp < d.todayGoalXp || localStorage.getItem('goalSound') === today) return;
    localStorage.setItem('goalSound', today);
    setTimeout(() => play('goal'), 900); // after the sound for the answer itself
  } catch { /* only a sound: never bother the student about it */ }
}
