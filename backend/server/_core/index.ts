import "dotenv/config";
import express, { type Express } from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { loadConfig, type AppConfig } from "./config";
import { cors, errorHandler, requestContext, securityHeaders } from "./http";
import { registerRestRoutes } from "./rest";

export function createApiApp(config: AppConfig = loadConfig()): Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(requestContext);
  app.use(securityHeaders);
  app.use(cors(config));
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "sbt-api" }));
  registerRestRoutes(app, config);
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  registerOAuthRoutes(app);
  app.use("/api/trpc", createExpressMiddleware({ router: appRouter, createContext }));
  app.use(errorHandler);
  return app;
}

async function startServer() {
  const config = loadConfig();
  const app = createApiApp(config);
  const server = createServer(app);
  if (config.NODE_ENV === "development") await setupVite(app, server);
  else serveStatic(app);

  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(config.PORT, "0.0.0.0", () => console.log(`Server listening on port ${config.PORT}`));
}

if (process.env.NODE_ENV !== "test") {
  startServer().catch(error => { console.error(error); process.exit(1); });
}
