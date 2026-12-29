# Lab 10 (Week 11) – Login and Ownership Checks: Notes

## 3.13 Why must the two login messages be identical?

If a wrong email said "no such user" and a wrong password said "wrong password", an attacker could
try many emails and learn which ones have an account. With one message for both cases
("Email or password is incorrect.") the login form gives away nothing about which emails exist.

## 6.7 Break-in results

| Test | What you did            | Expected                                         | What happened |
|------|-------------------------|--------------------------------------------------|---------------|
| 6.1  | Open /tasks logged out  | Login page                                       | Redirected to /login. |
| 6.2  | Wrong password          | One generic message                              | "Email or password is incorrect." (same text for an unknown email). |
| 6.3  | Open Ben's task as Amina| Not Found                                        | /tasks/7 returned the 404 page. |
| 6.4  | Forge the task id       | We could not find that item, and the task is unchanged | "We could not find that item."; `SELECT id, done FROM tasks WHERE id = 8` still shows `f`. |
| 6.5  | Use Ben's project       | A related item is missing, and no task is created | "A related item is missing."; `count(*)` of 'Sneaky' is 0. |
| 6.6  | Back button after logout| Login page                                       | Back went to /login again, no tasks or name on screen. The session row was deleted and the old cookie no longer works. |

## 6.10 OWASP Top 10 (2025)

| Risk | Where in your code |
|------|--------------------|
| A01 Broken Access Control | `requireUser()` at the top of `app/tasks/page.tsx` and `app/tasks/[id]/page.tsx`; `getCurrentUser()` in both actions in `app/tasks/actions.ts`; the owner rule `mine(userId)` / `ownerId: userId` in every query in `lib/repositories/tasks.ts` and `projects.ts`. |
| A04 Cryptographic Failures | Passwords stored only as bcrypt hashes (`$2b$12$`, salted, cost 12) in `users.password_hash`, checked with `bcrypt.compare` in `lib/auth.ts`; session id is a random UUID from `crypto.randomUUID()`; cookie is `secure` in production. |
| A07 Authentication Failures | `login()` in `lib/auth.ts`: one generic message for wrong email or password; server-side sessions in the `sessions` table with a 7-day `expires_at`; `HttpOnly` + `SameSite=Lax` cookie; `logout()` deletes the session row, not only the cookie. |
| A10 Mishandling of Exceptional Conditions | `toError()` in `lib/errors.ts` turns Prisma codes (P2002, P2025, P2003) into fixed error shapes and logs anything else without showing it; actions return `fail('NOT_FOUND' / 'BAD_REFERENCE' / 'UNAUTHENTICATED')` instead of crashing. |

## 6.11 Checklist

- [x] Passwords are stored only as bcrypt hashes.
- [x] Login uses one message for a wrong email and a wrong password.
- [x] The session cookie is HttpOnly and SameSite, and logout deletes the session in the database.
- [x] Every page and every action checks the user on the server.
- [x] Every repository query includes the owner.
- [x] All six break-in tests behave as expected.
- [x] Typecheck and build pass.

## 6.13 Reflection

**Why must the action check the user even though the page already did?**
A Server Action is a public address on the server, so anyone can send a request to it directly
with curl or a forged form, without ever loading the page. The page check only decides what is
shown, while the check inside the action is what really stops an unauthenticated change.

**What did putting the owner in the query protect against?**
It stops Insecure Direct Object Reference: a logged-in user changing an id in the URL or a hidden
field (task 8, project 3) to read or change someone else's data. Because the owner is part of the
`WHERE`, another user's row is simply not found, so there is no separate check that could be forgotten.

**Which risk from the OWASP list would still be open in this app?**
A09 Logging and Alerting Failures is still open: failed logins and forged requests are not recorded
anywhere, so nobody would notice an attack. Related to A07, there is also no rate limit or lockout
on the login form, so an attacker could keep guessing passwords.
