import { describe, expectTypeOf, it, vi } from "vitest"
import { detailDb } from "../data"
import { users } from "~~/tests/helpers/auth"
import type { EndpointResult } from "~~/tests/helpers/utils"
import * as u from "~~/tests/helpers/utils"

import endpoint from "~~/server/api/experiments/delete/[id].delete"

describe("Api Route /api/experiments/delete/[id].delete", () => {
  // definitions
  const data = detailDb
  /* eslint-disable @typescript-eslint/no-invalid-void-type */
  const expected: void = undefined

  const context = u.getTestContext({
    data, expected, endpoint,

    params: { id: data.id },
    user: users.user,
  })

  // mocks
  u.mockPrismaForIdDelete(context, "experiment")
  prisma.notification.create = vi.fn()

  // tests
  {
    // type test
    expectTypeOf<EndpointResult<typeof endpoint>>().toEqualTypeOf<typeof expected>()

    u.testSuccess(context)

    u.testIdFails(context)

    it("should_succeed_for_superuser_on_foreign_experiment", async () => {
      await u.expectSuccess(u.extendContext(context, { user: users.superuser }))
    })

    // needs to be last, because it changes the user mock
    u.testAuthFail(context, [users.unverified, users.user2, users.mod, users.admin])
  }
})
