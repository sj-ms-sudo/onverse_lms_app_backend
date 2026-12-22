import './globals.css';

export const metadata = { title: 'AdLearn admin' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><main className="mx-auto max-w-md p-4">{children}</main></body>
    </html>
  );
}
