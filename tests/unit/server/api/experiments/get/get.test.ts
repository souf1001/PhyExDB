import { describe, expectTypeOf } from "vitest"
import { detailDb } from "../data"
import { users } from "~~/tests/helpers/auth"
import type { EndpointResult } from "~~/tests/helpers/utils"
import * as u from "~~/tests/helpers/utils"

import { detail } from "../data"

import endpoint from "~~/server/api/experiments/get/index.get"

describe("Api Route /api/experiments/get/index.get", () => {
  // definitions
  const data = detailDb
  /* eslint-disable @typescript-eslint/no-invalid-void-type */
  const expected = detail
  const context = u.getTestContext({
    data, expected, endpoint,

    params: { id: data.id },
    user: users.superuser,
  })

  // mocks
  u.mockPrismaForIdGet(context, "experiment")

  // tests
  {
    // type test
    expectTypeOf<EndpointResult<typeof endpoint>>().toEqualTypeOf<typeof expected>()

    //superuser is allowed to see other experiments in draft
    u.testSuccess(context)

    //other users aren't
    u.testAuthFail(context, [users.user2, users.mod])
  }
})