import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  PORT: z.coerce.number().int().max(65535).optional(),
});

export const validateEnvSchema = (env: Record<string, unknown>) =>
  envSchema.parse(env);
