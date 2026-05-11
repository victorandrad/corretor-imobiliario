import { cookies } from 'next/headers';

export const SESSION_COOKIE = 'admin_session';

const BACKEND = process.env.BACKEND_URL || 'http://localhost:4000';

export async function isAuthed(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  try {
    const res = await fetch(`${BACKEND}/api/auth`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    return res.ok;
  } catch {
    return false;
  }
}
