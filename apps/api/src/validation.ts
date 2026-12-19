import type { z } from "zod";
import { ValidationError } from "./errors.ts";

/**
 * Check typed input against a schema's runtime rules (lengths, formats, trimming) and return the
 * cleaned value, throwing the first problem as a ValidationError.
 */
export function validate<S extends z.ZodType>(schema: S, data: z.input<S>): z.output<S> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new ValidationError(result.error.issues[0]?.message ?? "Invalid input");
  }
  return result.data;
}
