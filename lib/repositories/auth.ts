import { prisma } from '@/lib/prisma';

export function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export function createSession(data: { id: string; userId: number; expiresAt: Date }) {
  return prisma.session.create({ data });
}

export function findSession(id: string) {
  return prisma.session.findUnique({ where: { id }, include: { user: true } });
}

export function deleteSession(id: string) {
  return prisma.session.deleteMany({ where: { id } });
}
