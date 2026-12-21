import type { Prisma } from "@prisma/client"
import type { Event } from "./utils"
import { getIdPrismaWhereClause } from "./prisma"

/**
 * Retrieves a user based on the id provided in the event.
 */
export async function getUserByEvent(event: Event) {
  return nullTo404(async () => await prisma.user.findUnique({ where: getIdPrismaWhereClause(event), select: userSelect }))
}

/**
 * The user fields that may leave the server; excludes 2FA secrets.
 */
export const userSelect = {
  id: true,
  name: true,
  email: true,
  emailVerified: true,
  image: true,
  role: true,
  banned: true,
  banReason: true,
  banExpires: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect
