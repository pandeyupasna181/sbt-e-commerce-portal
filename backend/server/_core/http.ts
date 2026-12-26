import type { ErrorRequestHandler, RequestHandler } from "express";
import { randomUUID } from "node:crypto";
import type { AppConfig } from "./config";

export const requestContext: RequestHandler = (req, res, next) => {
  const requestId = typeof req.header("x-request-id") === "string" && req.header("x-request-id")!.length <= 100
    ? req.header("x-request-id")!
    : randomUUID();
  res.setHeader("x-request-id", requestId);
  res.locals.requestId = requestId;
  next();
};

export function cors(config: AppConfig): RequestHandler {
  return (req, res, next) => {
    const origin = req.header("origin");
    if (origin && config.allowedOrigins.includes(origin)) {
      res.setHeader("access-control-allow-origin", origin);
      res.setHeader("access-control-allow-credentials", "true");
      res.setHeader("vary", "Origin");
    }
    res.setHeader("access-control-allow-methods", "GET,HEAD,POST,PUT,PATCH,DELETE,OPTIONS");
    res.setHeader("access-control-allow-headers", "Content-Type, Authorization, X-Request-Id");
    if (req.method === "OPTIONS") return res.status(204).end();
    next();
  };
}

export const securityHeaders: RequestHandler = (_req, res, next) => {
  res.setHeader("x-content-type-options", "nosniff");
  res.setHeader("x-frame-options", "DENY");
  res.setHeader("referrer-policy", "strict-origin-when-cross-origin");
  next();
};

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  const requestId = String(res.locals.requestId ?? "unknown");
  console.error(`[HTTP ${requestId}] ${req.method} ${req.originalUrl}`, error instanceof Error ? error.message : error);
  if (res.headersSent) return;
  res.status(500).json({ error: { code: "INTERNAL_SERVER_ERROR", message: "An unexpected error occurred", requestId } });
};
