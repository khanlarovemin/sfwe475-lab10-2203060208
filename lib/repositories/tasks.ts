import { prisma } from '@/lib/prisma';

const include = { project: true } as const;

// A task belongs to a user through its project.
const mine = (userId: number) => ({ project: { ownerId: userId } });

export async function listTasks(userId: number, page = 1, size = 10) {
  const where = mine(userId);
  const [items, total] = await Promise.all([
    prisma.task.findMany({ where, orderBy: { id: 'asc' }, skip: (page - 1) * size, take: size, include }),
    prisma.task.count({ where }),
  ]);
  return { items, page, size, total, pages: Math.max(1, Math.ceil(total / size)) };
}

export function getTask(userId: number, id: number) {
  return prisma.task.findFirst({ where: { id, ...mine(userId) }, include });
}

export async function createTask(userId: number, data: { projectId: number; title: string; note?: string }) {
  const project = await prisma.project.findFirst({ where: { id: data.projectId, ownerId: userId } });
  if (!project) return null;
  return prisma.task.create({ data });
}

export async function setDone(userId: number, id: number, done: boolean) {
  const result = await prisma.task.updateMany({ where: { id, ...mine(userId) }, data: { done } });
  return result.count > 0;
}
