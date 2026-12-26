import type { Express, Request, Response } from "express";
import mysql from "mysql2/promise";
import { publicConfig, type AppConfig } from "./config";

async function databaseReady(databaseUrl?: string): Promise<{ ready: boolean; detail: string }> {
  if (!databaseUrl) return { ready: false, detail: "DATABASE_URL is not configured" };
  let connection: mysql.Connection | undefined;
  try {
    connection = await mysql.createConnection({ uri: databaseUrl, connectTimeout: 3000 });
    await connection.query("SELECT 1");
    return { ready: true, detail: "mysql reachable" };
  } catch (error) {
    return { ready: false, detail: error instanceof Error ? error.message : "mysql unavailable" };
  } finally {
    await connection?.end().catch(() => undefined);
  }
}

export function registerRestRoutes(app: Express, config: AppConfig): void {
  app.get("/api/v1/health", (_req, res) => res.json({ status: "ok", service: "sbt-api", version: "v1" }));
  app.get("/api/v1/meta", (_req, res) => res.json(publicConfig(config)));
  app.get("/api/v1/readiness", async (_req: Request, res: Response) => {
    const database = await databaseReady(config.DATABASE_URL);
    const body = { status: database.ready ? "ready" : "not_ready", checks: { database }, requestId: res.locals.requestId };
    return res.status(database.ready ? 200 : 503).json(body);
  });
}
