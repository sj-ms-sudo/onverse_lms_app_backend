import { clearToken, getToken } from './token';

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

const base = () => process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

async function send(path: string, init: RequestInit = {}) {
  const token = await getToken();
  const res = await fetch(base() + path, { ...init, headers: { ...init.headers, ...(token && { Authorization: `Bearer ${token}` }) } });
  if (res.status === 401 && path !== '/auth/login' && !path.startsWith('/auth/otp/')) {
    await clearToken();
    window.location.href = '/login';
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const message = Array.isArray(data.message) ? data.message[0] : data.message;
    throw new ApiError(res.status, message || 'Something went wrong. Try again.');
  }
  return res;
}

export async function api<T>(path: string, body?: unknown, method = body ? 'POST' : 'GET'): Promise<T> {
  const form = body instanceof FormData;
  const res = await send(path, {
    method,
    headers: form ? {} : { 'Content-Type': 'application/json' },
    body: form ? body : body ? JSON.stringify(body) : undefined,
  });
  return (await res.json()) as T;
}

/** A file behind sign in, as a local URL. */
export const fileUrl = async (path: string) => URL.createObjectURL(await (await send(path)).blob());
