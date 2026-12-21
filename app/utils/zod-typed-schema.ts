import type { TypedSchema, TypedSchemaError } from "vee-validate"
import type { z } from "zod"

/**
 * Wraps a zod schema for vee-validate's `useForm`.
 * Replaces `@vee-validate/zod`, which only supports zod 3.
 */
export function toTypedSchema<T extends z.ZodType>(schema: T): TypedSchema<z.input<T>, z.output<T>> {
  return {
    __type: "VVTypedSchema",
    async parse(values) {
      const result = await schema.safeParseAsync(values)
      if (result.success) {
        return { value: result.data, errors: [] }
      }

      const errors: Record<string, TypedSchemaError> = {}
      for (const issue of result.error.issues) {
        const path = toFieldPath(issue.path)
        errors[path] ??= { path, errors: [] }
        errors[path].errors.push(issue.message)
      }
      return { errors: Object.values(errors) }
    },
  }
}

/**
 * Converts a zod issue path to vee-validate's field path syntax, e.g. `sections[0].files`.
 */
function toFieldPath(path: PropertyKey[]): string {
  return path
    .map((key, i) => typeof key === "number" ? `[${key}]` : `${i === 0 ? "" : "."}${String(key)}`)
    .join("")
}
