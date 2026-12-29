'use client';

import { useFormState } from 'react-dom';
import { loginAction } from '@/app/login/actions';

export function LoginForm() {
  const [state, action] = useFormState(loginAction, null);
  const error = state && !state.ok ? state.error : null;
  return (
    <form action={action}>
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" autoComplete="username" />
      <p className="error">{error?.fields?.email?.[0]}</p>
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete="current-password" />
      <p className="error">{error?.fields?.password?.[0]}</p>
      <p role="status" className="error">{error && !error.fields ? error.message : ''}</p>
      <button>Log in</button>
    </form>
  );
}
