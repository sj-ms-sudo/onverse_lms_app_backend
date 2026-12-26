import './globals.css';

export const metadata = { title: 'Onverse admin' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Atkinson+Hyperlegible:wght@400;700&display=swap" /></head>
      <body><main className="mx-auto max-w-3xl p-4">{children}</main></body>
    </html>
  );
}
