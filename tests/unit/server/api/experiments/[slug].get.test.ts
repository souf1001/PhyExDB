import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest"
import { v4 as uuidv4 } from "uuid"
import { detail, detailDb, listsDb } from "./data"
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

    it("should_succeed_for_moderator_when_in_review", async () => {
      u.mockPrismaForSlugOrIdGet({ data: { ...data, status: "IN_REVIEW" } }, "experiment")
      const response = await endpoint(u.getEvent({ ...context, user: users.mod }))
      u.mockPrismaForSlugOrIdGet(context, "experiment")

      expect(response).toStrictEqual({ ...expected, status: "IN_REVIEW" })
    })

    it("should_not_return_raw_reports", async () => {
      const report = {
        id: uuidv4(),
        message: "message",
        userId: users.user2.id,
        experimentId: data.id,
        createdAt: new Date(),
        seenByOwner: false,
      }
      const revisionOf = { ...listsDb[1]!, Report: [report] }
      u.mockPrismaForSlugOrIdGet({ data: { ...data, Report: [report], revisionOf } }, "experiment")
      const response = await endpoint(u.getEvent(context))
      u.mockPrismaForSlugOrIdGet(context, "experiment")

      expect(response).not.toHaveProperty("Report")
      expect(response.revisionOf).not.toHaveProperty("Report")
      const openReport = { id: report.id, message: report.message, createdAt: report.createdAt }
      expect(response.openReports).toStrictEqual([openReport, openReport])
    })

    it("should_succeed_for_superuser_on_foreign_draft", async () => {
      const response = await endpoint(u.getEvent({ ...context, user: users.superuser }))

      expect(response).toStrictEqual({ ...expected, owner })
    })

    // needs to be last, because it changes the user mock
    u.testAuthFail(context, [users.guest, users.user2, users.mod])
  }

  describe("owner contact", () => {
    // published, so every role may open it and only the owner field differs
    const published = { ...detailDb, status: "PUBLISHED" as const }
    beforeEach(() => u.mockPrismaForSlugOrIdGet({ data: published }, "experiment"))
    afterEach(() => u.mockPrismaForSlugOrIdGet(context, "experiment"))

    for (const role of ["superuser", "admin"] as const) {
      it(`returns name and email of the owner for ${role}`, async () => {
        await u.expectSuccess(u.extendContext(context, {
          data: published,
          user: users[role],
          expected: { ...detail, status: "PUBLISHED", owner },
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
      const orphan = { ...published, userId: null }
      u.mockPrismaForSlugOrIdGet({ data: orphan }, "experiment")
      await u.expectSuccess(u.extendContext(context, {
        data: orphan,
        user: users.superuser,
        expected: { ...detail, status: "PUBLISHED", userId: null, owner: { name: null, email: null } },
      }))
    })
  })
})
