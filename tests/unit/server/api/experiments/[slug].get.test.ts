import { describe, expect, expectTypeOf, it, vi } from "vitest"
import { detail, detailDb } from "./data"
import { users } from "~~/tests/helpers/auth"
import type { EndpointResult } from "~~/tests/helpers/utils"
import * as u from "~~/tests/helpers/utils"

import endpoint from "~~/server/api/experiments/[slug].get"

describe("Api Route /api/experiments/[slug].get", () => {
  // definitions
  const data = detailDb
  const expected = { ...detail, owner: null }

  const context = u.getTestContext({
    data, expected, endpoint,

    params: { slug: data.slug },
    user: users.user,
  })

  // mocks
  u.mockPrismaForSlugOrIdGet(context, "experiment")
  const owner = { name: "Owner", email: "owner@test.test" }
  prisma.user.findUnique = vi.fn().mockResolvedValue(owner)

  // tests
  {
    // type test
    expectTypeOf<EndpointResult<typeof endpoint>>().toEqualTypeOf<typeof detail>()

    u.testSuccessWithSlugAndId(context)

    u.testSlugFails(context)
  }

  describe("owner contact", () => {
    for (const role of ["superuser", "admin"] as const) {
      it(`returns name and email of the owner for ${role}`, async () => {
        await u.expectSuccess(u.extendContext(context, {
          user: users[role],
          expected: { ...detail, owner },
        }))
      })
    }

    for (const role of ["user", "mod", "guest"] as const) {
      it(`returns no owner for ${role}`, async () => {
        const response = await endpoint(u.getEvent(u.extendContext(context, { user: users[role] })))
        expect(response.owner).toBeNull()
      })
    }

    it("marks a deleted owner account for superuser", async () => {
      const orphan = { ...detailDb, userId: null }
      u.mockPrismaForSlugOrIdGet({ data: orphan }, "experiment")
      await u.expectSuccess(u.extendContext(context, {
        data: orphan,
        user: users.superuser,
        expected: { ...detail, userId: null, owner: { name: null, email: null } },
      }))
      u.mockPrismaForSlugOrIdGet(context, "experiment")
    })
  })
})
