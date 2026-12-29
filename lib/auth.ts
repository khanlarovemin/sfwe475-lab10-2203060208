import { randomUUID } from 'crypto';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { fail } from './errors';
import type { Result } from './result';
import { createSession, deleteSession, findSession, findUserByEmail } from './repositories/auth';

const SESSION_DAYS = 7;

export type CurrentUser = { id: number; name: string; email: string };

// One message for a wrong email and a wrong password, so an attacker cannot find out which emails exist.
export async function login(email: string, password: string): Promise<Result<{ id: number }>> {
  const user = await findUserByEmail(email);
  const hash = user?.passwordHash ?? '';
  const ok = hash !== '' && (await bcrypt.compare(password, hash));
  if (!user || !ok) return fail('INVALID_LOGIN');

  const id = randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await createSession({ id, userId: user.id, expiresAt });
  cookies().set('session', id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });
  return { ok: true, data: { id: user.id } };
}

// Who is asking?
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const id = cookies().get('session')?.value;
  if (!id) return null;
  const session = await findSession(id);
  if (!session || session.expiresAt < new Date()) return null;
  const { user } = session;
  return { id: user.id, name: user.name, email: user.email };
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  return user;
}

export async function logout(): Promise<void> {
  const id = cookies().get('session')?.value;
  if (id) await deleteSession(id);
  cookies().delete('session');
}
