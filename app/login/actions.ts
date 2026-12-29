'use server';

import { redirect } from 'next/navigation';
import { login, logout } from '@/lib/auth';
import { fail } from '@/lib/errors';
import type { Result } from '@/lib/result';

export type LoginState = Result<{ id: number }> | null;

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  if (!email || !password) {
    return fail('INVALID', {
      email: email ? undefined : ['Email is required'],
      password: password ? undefined : ['Password is required'],
    });
  }
  const result = await login(email, password);
  if (!result.ok) return result;
  redirect('/tasks');
}

export async function logoutAction() {
  await logout();
  redirect('/login');
}
