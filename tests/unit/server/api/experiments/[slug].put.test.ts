import { describe, expectTypeOf, it, vi } from "vitest"
import { detail, detailDb } from "./data"
import { users } from "~~/tests/helpers/auth"
import type { EndpointResult } from "~~/tests/helpers/utils"
import * as u from "~~/tests/helpers/utils"

import endpoint from "~~/server/api/experiments/[slug].put"

describe("Api Route api/experiments/[slug].put", async () => {
  // definitions
  const sections: ExperimentSectionList[] = []
  const attributes: ExperimentAttributeDetail[] = []

  const body = {
    name: "Experiment",
    duration: [30],
    sections: [],
    attributes: [],
  }

  const data = detailDb
  const expected = detail

  const context = u.getTestContext({
    data, expected, endpoint,

    body: body,
    params: { slug: data.slug },
    user: users.user,
  })

  // mocks

  u.mockPrismaForSlugOrIdPut(context, "experiment")
  prisma.$transaction = vi.fn().mockResolvedValue([undefined, detailDb])
  prisma.experimentFile.deleteMany = vi.fn()
  prisma.notification.create = vi.fn()
  vi.stubGlobal("$fetch", async (path: string) => {
    if (path === "/api/experiments/sections") {
      return sections
    } else if (path === "/api/experiments/attributes") {
      return attributes
    }
  })

  // tests
  {
    // type test
    expectTypeOf<EndpointResult<typeof endpoint>>().toEqualTypeOf<typeof expected>()

    u.testSuccessWithSlugAndId(context)

    u.testSlugFails(context)
    u.testZodFail(context, [
      {
        body: { },
      },
    ])
    it("should_succeed_for_superuser_on_foreign_experiment", async () => {
      await u.expectSuccess(u.extendContext(context, { user: users.superuser }))
    })
    // needs to be last, because it changes the user mock
    u.testAuthFail(context, [users.guest, users.mod, users.admin])
  }
})
