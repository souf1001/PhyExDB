import { describe, expectTypeOf } from "vitest"
import { detail } from "./data"
import { users } from "~~/tests/helpers/auth"
import type { EndpointResult } from "~~/tests/helpers/utils"
import * as u from "~~/tests/helpers/utils"

import endpoint from "~~/server/api/experiments/attributes/index.post"

describe("Api Route /api/experiments/attributes/index.post", () => {
  // definitions
  const body = { name: "Attribute", values: ["Value"], multipleSelection: false }

  const data = undefined
  const expected = detail

  const context = u.getTestContext({
    data, expected, endpoint,

    body,
    user: users.admin,
  })

  // mocks
  u.mockPrismaForPost(context, "experimentAttribute")

  // tests
  {
    // type test
    expectTypeOf<EndpointResult<typeof endpoint>>().toEqualTypeOf<typeof expected>()

    u.testSuccess(context)

    u.testZodFailWithEmptyBody(context)
    // needs to be last, because it changes the user mock
    u.testAuthFail(context, [users.guest, users.user])
  }
})
