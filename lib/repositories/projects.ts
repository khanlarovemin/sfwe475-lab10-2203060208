import { prisma } from '@/lib/prisma';

export function listProjects(userId: number) {
  return prisma.project.findMany({ where: { ownerId: userId }, orderBy: { name: 'asc' } });
}
