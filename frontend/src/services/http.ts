/** Thin fetch wrapper for the VivahCraft API: cookies included, `{ data } | { error }` envelopes unwrapped. */

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message);
  }
}
/** API not reachable (backend stopped, network down). */
export class ServiceUnavailableError extends Error {}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

export async function api<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: 'include',
      headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ServiceUnavailableError('Cannot reach the server.');
  }
  const json = (await res.json().catch(() => null)) as { data?: T; error?: { message?: string; code?: string } } | null;
  // The dev proxy answers with a non-JSON 5xx when the API is down.
  if (!json && res.status >= 404) throw new ServiceUnavailableError('Cannot reach the server.');
  if (!res.ok || json?.data === undefined) {
    throw new ApiError(json?.error?.message ?? 'Something went wrong. Please try again.', res.status, json?.error?.code);
  }
  return json.data;
}

/** Message suitable for showing to the user; `unavailable` is the translated "server unreachable" text. */
export function errorMessage(e: unknown, unavailable: string): string {
  if (e instanceof ServiceUnavailableError) return unavailable;
  if (e instanceof Error) return e.message;
  return String(e);
}
