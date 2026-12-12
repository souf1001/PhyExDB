import { describe, expect, expectTypeOf, it, vi } from "vitest"
import { filesIn, fileDetails } from "./data"
import { users } from "~~/tests/helpers/auth"
import type { EndpointResult } from "~~/tests/helpers/utils"
import * as u from "~~/tests/helpers/utils"

import endpoint from "~~/server/api/files/index.post"

describe("Api Route /api/files/index.post", () => {
  // definitions
  const body = {
    files: filesIn,
  }

  const data = undefined
  const expected = fileDetails

  const context = u.getTestContext({
    data, expected, endpoint,

    body,
    user: users.user,
  })

  // mocks
  prisma.file.create = vi.fn().mockImplementation(async (params: {
    data: { path: string, originalName: string, mimeType: string }
  }) => {
    return Promise.resolve({
      id: "uuid",
      path: params.data.path,
      mimeType: params.data.mimeType,
      originalName: params.data.originalName,
    })
  })

  // tests
  {
    // type test
    expectTypeOf<EndpointResult<typeof endpoint>>().toEqualTypeOf<FileDetail[]>()

    u.testSuccess(context)

    it("should_only_return_public_uploader_fields", async () => {
      const uploader = { ...users.user, twoFactorSecret: "secret", twoFactorRecoveryCodes: ["code"] }
      const create = prisma.file.create
      prisma.file.create = vi.fn().mockImplementation(({ include }) => Promise.resolve({
        id: "uuid",
        createdBy: u.applySelect(uploader, include.createdBy.select),
      }))

      const response = await endpoint(u.getEvent(context))
      prisma.file.create = create

      for (const file of response) {
        expect(file).toHaveProperty("createdBy", { id: users.user.id, name: users.user.name })
      }
    })

    // needs to be last, because it changes the user mock
    u.testAuthFail(context, [users.guest, users.unverified])
  }
})
