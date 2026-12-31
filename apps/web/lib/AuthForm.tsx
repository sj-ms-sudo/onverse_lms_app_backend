'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from './api';
import { setToken } from './token';

type Step = 'email' | 'code' | 'password';
type SignedIn = { token: string; user: { role: string } };

/** Email code first, password as the other way in. Accounts are made by staff in the CRM. */
export function AuthForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('email');
  const [f, setF] = useState({ email: '', code: '', username: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0); // seconds until another code can be asked for

  useEffect(() => {
    if (!wait) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const go = (next: Step) => { setStep(next); setError(''); setF((v) => ({ ...v, code: '', password: '' })); };

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError('');
    try { await action(); } catch (err) { setError((err as Error).message); }
    setBusy(false);
  }

  const sendCode = () => run(async () => {
    await api('/auth/otp/request', { email: f.email });
    go('code');
    setWait(60);
  });

  async function enter({ token, user }: SignedIn) {
    if (user.role !== 'STUDENT') throw new Error('This app is for students. Staff sign in on the CRM.');
    await setToken(token);
    router.replace('/');
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step === 'email') return void sendCode();
    void run(async () => enter(step === 'code'
      ? await api<SignedIn>('/auth/otp/verify', { email: f.email, code: f.code })
      : await api<SignedIn>('/auth/login', { username: f.username, password: f.password })));
  }

  return (
    <form onSubmit={submit} className="stack">
      <div className="art" aria-hidden />
      <h1 className="title">Log in</h1>

      {step === 'email' && (
        <input key="email" type="email" required autoComplete="email" autoCapitalize="none" placeholder="Email" aria-label="Email" className="input"
          value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      )}

      {step === 'code' && (
        <>
          <p role="status">If {f.email.trim()} is registered, we have sent it a 6 digit code. Check your spam folder too.</p>
          <input key="code" required inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} placeholder="6 digit code" aria-label="Code" className="input"
            value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.replace(/\D/g, '') })} />
        </>
      )}

      {step === 'password' && (
        <>
          <input key="username" required autoComplete="username" autoCapitalize="none" placeholder="Email or username" aria-label="Email or username" className="input"
            value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} />
          <input type="password" required autoComplete="current-password" placeholder="Password" aria-label="Password" className="input"
            value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        </>
      )}

      {error && <p role="alert" className="text-red-600">{error}</p>}
      <button disabled={busy} className="btn">{busy ? 'Please wait…' : step === 'email' ? 'Email me a code' : 'Log in'}</button>

      {step === 'code' && (
        <>
          <button type="button" className="pill self-center!" disabled={busy || wait > 0} onClick={sendCode}>{wait > 0 ? `Send again in ${wait}s` : 'Send a new code'}</button>
          <button type="button" className="pill self-center!" onClick={() => go('email')}>Use a different email</button>
        </>
      )}
      <button type="button" className="pill self-center!" onClick={() => go(step === 'password' ? 'email' : 'password')}>
        {step === 'password' ? 'Log in with an email code' : 'Use password instead'}
      </button>
    </form>
  );
}
