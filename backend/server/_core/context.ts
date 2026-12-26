import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import { sdk, type AuthenticatedUser } from "./sdk";
import { COOKIE_NAME } from "@shared/const";
import { parse as parseCookieHeader } from "cookie";
import { eq } from "drizzle-orm";
import { getDb } from "../db";
import { authSessions } from "../../drizzle/schema";
import { hashToken, isExpired } from "./security";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: AuthenticatedUser | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: AuthenticatedUser | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
    if (user && user.openId.startsWith("local_")) {
      const cookies = parseCookieHeader(opts.req.headers.cookie ?? "");
      const bearer = opts.req.headers.authorization?.startsWith("Bearer ") ? opts.req.headers.authorization.slice(7) : undefined;
      const rawToken = cookies[COOKIE_NAME] ?? bearer;
      const db = await getDb();
      const localSession = rawToken && db ? (await db.select().from(authSessions).where(eq(authSessions.tokenHash, hashToken(rawToken))).limit(1))[0] : undefined;
      if (!localSession || localSession.userId !== user.id || localSession.revokedAt || isExpired(localSession.expiresAt)) {
        user = null;
      } else {
        await db!.update(authSessions).set({ lastUsedAt: new Date() }).where(eq(authSessions.id, localSession.id));
      }
    }
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
