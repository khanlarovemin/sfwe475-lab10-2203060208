'use server';

import { revalidatePath } from 'next/cache';
import { newTaskSchema } from '@/lib/schemas';
import { createTask, setDone } from '@/lib/repositories/tasks';
import { fail, toError } from '@/lib/errors';
import { getCurrentUser } from '@/lib/auth';
import type { Result } from '@/lib/result';

export type FormState = Result<{ id: number }> | null;

// An action is a public address: anyone can call it without the page, so it checks the user itself.
export async function createTaskAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return fail('UNAUTHENTICATED');
  const parsed = newTaskSchema.safeParse({
    projectId: formData.get('projectId'),
    title: formData.get('title'),
    note: formData.get('note') || undefined,
  });
  if (!parsed.success) return fail('INVALID', parsed.error.flatten().fieldErrors);
  try {
    const task = await createTask(user.id, parsed.data);
    if (!task) return fail('BAD_REFERENCE');
    revalidatePath('/tasks');
    return { ok: true, data: { id: task.id } };
  } catch (e) {
    return toError(e);
  }
}

export async function toggleDoneAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return fail('UNAUTHENTICATED');
  const id = Number(formData.get('id'));
  const done = formData.get('done') === 'true';
  try {
    const changed = await setDone(user.id, id, done);
    if (!changed) return fail('NOT_FOUND');
    revalidatePath('/tasks');
    revalidatePath(`/tasks/${id}`);
    return { ok: true, data: { id } };
  } catch (e) {
    return toError(e);
  }
}
