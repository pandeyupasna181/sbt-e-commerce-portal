import { z } from "zod";

const environmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.string().url().optional(),
  MANUS_PROJECT_ID: z.string().default("sbt-local"),
  MANUS_JWT_SECRET: z.string().min(16).default("local-development-secret-at-least-32-chars"),
  CORS_ALLOWED_ORIGINS: z.string().default("http://localhost:5173"),
});

export type AppConfig = z.infer<typeof environmentSchema> & {
  allowedOrigins: string[];
};

export function loadConfig(source: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = environmentSchema.parse(source);
  if (parsed.NODE_ENV === "production" && !source.DATABASE_URL) {
    throw new Error("DATABASE_URL is required in production");
  }
  if (parsed.NODE_ENV === "production" && parsed.MANUS_JWT_SECRET === "local-development-secret-at-least-32-chars") {
    throw new Error("MANUS_JWT_SECRET must be replaced in production");
  }
  return {
    ...parsed,
    allowedOrigins: parsed.CORS_ALLOWED_ORIGINS.split(",").map(origin => origin.trim()).filter(Boolean),
  };
}

export function publicConfig(config: AppConfig) {
  return {
    environment: config.NODE_ENV,
    apiVersion: "v1",
    allowedOrigins: config.allowedOrigins,
  };
}
