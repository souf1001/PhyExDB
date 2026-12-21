import { describe, expect, expectTypeOf, it, vi } from "vitest"
import { lists } from "./data"
import { users } from "~~/tests/helpers/auth"
import type { EndpointResult } from "~~/tests/helpers/utils"
import * as u from "~~/tests/helpers/utils"

import endpoint from "~~/server/api/users/index.get"

describe("Api Route GET /api/users/index", () => {
  // definitions
  const data = lists
  const expected = u.page(data)

  const context = u.getTestContext({
    data, expected, endpoint,

    user: users.admin,
  })

  // mocks
  u.mockPrismaForGetAll(context, "user")

  // tests
  {
    // type test
    expectTypeOf<EndpointResult<typeof endpoint>>().toEqualTypeOf<typeof expected>()

    u.testSuccessWithPagination(context, data)

    it("should_not_return_2fa_secrets", async () => {
      const rows = data.map(user => ({ ...user, twoFactorSecret: "secret", twoFactorRecoveryCodes: ["code"] }))
      prisma.user.findMany = vi.fn().mockImplementation(({ select }) => Promise.resolve(rows.map(row => u.applySelect(row, select))))

      const response = await endpoint(u.getEvent(context))

      expect(response.items).toHaveLength(rows.length)
      for (const user of response.items) {
        expect(user).not.toHaveProperty("twoFactorSecret")
        expect(user).not.toHaveProperty("twoFactorRecoveryCodes")
      }
    })
  }
})
