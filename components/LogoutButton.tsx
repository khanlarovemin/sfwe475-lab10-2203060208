import { logoutAction } from '@/app/login/actions';

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button>Log out</button>
    </form>
  );
}
