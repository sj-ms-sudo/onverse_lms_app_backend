'use client';
import { useEffect, useState } from 'react';
import { play, setSound, soundOn } from './sound';

export function SoundSwitch() {
  const [on, setOn] = useState(true);
  useEffect(() => setOn(soundOn()), []);
  const toggle = () => {
    setSound(!on);
    setOn(!on);
    if (!on) play('correct');
  };
  return <button className="pill" role="switch" aria-checked={on} onClick={toggle}>Sound effects: {on ? 'On' : 'Off'}</button>;
}
