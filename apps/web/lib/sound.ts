// Sounds are made in code with Web Audio, so there are no audio files to ship or license.
import { api } from './api';
import type { Dashboard } from './types';

const KEY = 'sound';

/** [frequency in Hz, start in seconds, length in seconds] */
type Note = [number, number, number];
/** Extra partials on top of each note, as [pitch multiple, loudness, length multiple]. */
type Voice = [number, number, number][];
const WOOD: Voice = [[1, 1, 1], [4, 0.18, 0.25]]; // marimba
const BELL: Voice = [[1, 1, 1], [2.76, 0.22, 0.5], [5.4, 0.07, 0.25]];
const SOUNDS = {
  tap: { voice: [[1, 1, 1]], volume: 0.09, bend: 1.8, notes: [[300, 0, 0.07]] }, // bubble pop
  correct: { voice: BELL, volume: 0.14, notes: [[784, 0, 0.25], [1175, 0.09, 0.45]] },
  wrong: { voice: WOOD, volume: 0.2, notes: [[247, 0, 0.18], [185, 0.14, 0.3]] },
  pass: { voice: WOOD, volume: 0.2, notes: [[523, 0, 0.2], [659, 0.08, 0.2], [784, 0.16, 0.2], [1047, 0.24, 0.45]] },
  finish: { voice: BELL, volume: 0.11, notes: [[523, 0, 0.2], [659, 0.1, 0.2], [784, 0.2, 0.2], [1047, 0.32, 0.8], [1319, 0.32, 0.8], [1568, 0.32, 0.8]] },
  goal: { voice: BELL, volume: 0.1, notes: [[1047, 0, 0.15], [1319, 0.07, 0.15], [1568, 0.14, 0.15], [2093, 0.21, 0.7]] },
} satisfies Record<string, { voice: Voice; volume: number; bend?: number; notes: Note[] }>;

export const soundOn = () => localStorage.getItem(KEY) !== 'off';
export const setSound = (on: boolean) => localStorage.setItem(KEY, on ? 'on' : 'off');

let audio: AudioContext | undefined;

export function play(name: keyof typeof SOUNDS) {
  if (!soundOn() || document.hidden) return;
  try {
    audio ??= new AudioContext();
    if (audio.state !== 'running') void audio.resume();
    const { voice, volume, notes, bend }: { voice: Voice; volume: number; bend?: number; notes: Note[] } = SOUNDS[name];
    for (const [frequency, start, length] of notes) {
      for (const [multiple, loudness, decay] of voice) {
        const at = audio.currentTime + start;
        const end = at + length * decay;
        const tone = audio.createOscillator();
        const gain = audio.createGain();
        tone.frequency.setValueAtTime(frequency * multiple, at);
        if (bend) tone.frequency.exponentialRampToValueAtTime(frequency * multiple * bend, end);
        // A short fade in and out stops the clicks a bare tone makes.
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(volume * loudness, at + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, end);
        tone.connect(gain).connect(audio.destination);
        tone.start(at);
        tone.stop(end);
      }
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
