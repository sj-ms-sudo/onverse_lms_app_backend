import './globals.css';
import { TapSounds } from '../lib/TapSounds';

export const metadata = { title: 'Onverse' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Atkinson+Hyperlegible:wght@400;700&display=swap" /></head>
      <body><main>{children}</main><TapSounds /></body>
    </html>
  );
}
