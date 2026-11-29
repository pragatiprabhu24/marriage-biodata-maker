import type { LoginInput, RegisterInput } from '@/features/auth/schemas';

export class ServiceUnavailableError extends Error {}

async function post(path: string, body: unknown): Promise<void> {
  let res: Response;
  try {
    res = await fetch(`/api/auth/${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ServiceUnavailableError();
  }
  // No API running (e.g. dev proxy target is down) surfaces as 5xx/404 from the proxy.
  if (res.status === 404 || res.status >= 502) throw new ServiceUnavailableError();
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(data?.error?.message ?? 'Request failed');
  }
}

export const authService = {
  login: (input: LoginInput) => post('login', input),
  register: (input: RegisterInput) => post('register', input),
};
