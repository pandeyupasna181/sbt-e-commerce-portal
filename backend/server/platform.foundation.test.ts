import { describe, expect, it } from "vitest";
import { loadConfig } from "./_core/config";
import { createApiApp } from "./_core/index";
import { createServer } from "node:http";

async function withServer(run: (baseUrl: string) => Promise<void>) {
  const app = createApiApp(loadConfig({ NODE_ENV: "test", MANUS_PROJECT_ID: "test", MANUS_JWT_SECRET: "test-secret-long-enough" }));
  const server = createServer(app);
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Test server did not bind");
  try { await run(`http://127.0.0.1:${address.port}`); } finally { await new Promise<void>(resolve => server.close(() => resolve())); }
}

describe("Phase 1 platform foundation", () => {
  it("validates production requirements", () => {
    expect(() => loadConfig({ NODE_ENV: "production", MANUS_PROJECT_ID: "prod", MANUS_JWT_SECRET: "short" })).toThrow();
    const config = loadConfig({ NODE_ENV: "production", DATABASE_URL: "mysql://user:pass@localhost:3306/sbt", MANUS_PROJECT_ID: "prod", MANUS_JWT_SECRET: "a-production-secret-long-enough" });
    expect(config.PORT).toBe(3000);
    expect(config.allowedOrigins).toEqual(["http://localhost:5173"]);
  });

  it("serves health, metadata, request ids, and CORS headers", async () => {
    await withServer(async baseUrl => {
      const response = await fetch(`${baseUrl}/api/v1/health`, { headers: { origin: "http://localhost:5173" } });
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({ status: "ok", service: "sbt-api", version: "v1" });
      expect(response.headers.get("x-request-id")).toBeTruthy();
      expect(response.headers.get("access-control-allow-origin")).toBe("http://localhost:5173");
      const meta = await fetch(`${baseUrl}/api/v1/meta`).then(result => result.json());
      expect(meta.apiVersion).toBe("v1");
    });
  });

  it("reports database readiness separately from liveness", async () => {
    await withServer(async baseUrl => {
      const response = await fetch(`${baseUrl}/api/v1/readiness`);
      expect(response.status).toBe(503);
      expect(await response.json()).toMatchObject({ status: "not_ready", checks: { database: { ready: false } } });
    });
  });
});
