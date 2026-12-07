import { z } from "zod/v4"

export function toolSchema<Shape extends z.ZodRawShape>(schema: z.ZodObject<Shape>) {
  const jsonSchema = z.toJSONSchema(schema)
  return { "~standard": { ...schema["~standard"], jsonSchema: { input: () => jsonSchema, output: () => jsonSchema } } }
}
