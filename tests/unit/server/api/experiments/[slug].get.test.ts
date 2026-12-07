import { describe, expect, expectTypeOf, it } from "vitest"
import { v4 as uuidv4 } from "uuid"
import { detail, detailDb, listsDb } from "./data"
import { users } from "~~/tests/helpers/auth"
import type { EndpointResult } from "~~/tests/helpers/utils"
import * as u from "~~/tests/helpers/utils"

import endpoint from "~~/server/api/experiments/[slug].get"

describe("Api Route /api/experiments/[slug].get", () => {
  // definitions
  const data = detailDb
  const expected = detail

  const context = u.getTestContext({
    data, expected, endpoint,

    params: { slug: data.slug },
    user: users.user,
  })

  // mocks
  u.mockPrismaForSlugOrIdGet(context, "experiment")

  // tests
  {
    // type test
    expectTypeOf<EndpointResult<typeof endpoint>>().toEqualTypeOf<typeof expected>()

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

      expect(response).toStrictEqual(expected)
    })

    // needs to be last, because it changes the user mock
    u.testAuthFail(context, [users.guest, users.user2, users.mod])
  }
})
