// The only place that touches token storage (swap for Capacitor Preferences later).
const KEY = 'token';
export const getToken = async () => localStorage.getItem(KEY);
export const setToken = async (token: string) => localStorage.setItem(KEY, token);
export const clearToken = async () => localStorage.removeItem(KEY);
