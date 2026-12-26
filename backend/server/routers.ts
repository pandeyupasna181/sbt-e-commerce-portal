import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { sdk } from "./_core/sdk";
import { getDb } from "./db";
import { and, desc, eq, like, sql } from "drizzle-orm";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { hashPassword, verifyPassword, createRawToken, hashToken, createOtpCode, isExpired, SESSION_TTL_MS, VERIFICATION_TTL_MS, RESET_TTL_MS, OTP_TTL_MS } from "./_core/security";
import {
  addresses, auditEvents, cartItems, categories, notifications, orderItems, orders, organizations,
  products, stores, supportTickets, users, wishlists, authSessions, emailVerificationTokens, passwordResetTokens, otpChallenges,
} from "../drizzle/schema";

const idInput = z.object({ id: z.number().int().positive() });
const statusValues = ["DRAFT", "PENDING_REVIEW", "ACTIVE", "REJECTED", "SUSPENDED"] as const;
const orderStatusValues = ["PENDING", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

function insertId(result: unknown): number {
  const header = Array.isArray(result) ? result[0] : result;
  const id = Number((header as { insertId?: unknown } | null)?.insertId);
  if (!Number.isFinite(id)) throw new Error("Database did not return an inserted id");
  return id;
}
async function persistSession(db: any, userId: number, token: string, ctx: any) {
  await db.insert(authSessions).values({ id: randomUUID(), userId, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + SESSION_TTL_MS), userAgent: ctx.req.get("user-agent")?.slice(0, 500), ipAddress: ctx.req.ip });
}
async function currentUserId(ctx: { user: { id: number } | null }) {
  if (!ctx.user) throw new Error("Authentication required");
  return ctx.user.id;
}
async function audit(actorId: number, action: string, resourceType: string, resourceId?: number, metadata?: unknown) {
  const db = await getDb();
  if (db) await db.insert(auditEvents).values({ actorId, action, resourceType, resourceId, metadata: metadata ? JSON.stringify(metadata) : null });
}
async function notify(userId: number, title: string, message: string) {
  const db = await getDb();
  if (db) await db.insert(notifications).values({ userId, title, message });
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    register: publicProcedure.input(z.object({ name: z.string().min(2).max(160), email: z.string().email(), phone: z.string().min(7).max(32).optional(), password: z.string().min(8).max(128) })).mutation(async ({ input, ctx }) => {
      const db = await getDb(); if (!db) throw new Error("Database is not available");
      const email = input.email.trim().toLowerCase();
      const found = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (found[0]) throw new Error("Email is already registered");
      const openId = `local_${randomUUID()}`;
      const result = await db.insert(users).values({ openId, name: input.name.trim(), email, phone: input.phone, passwordHash: hashPassword(input.password), loginMethod: "password" });
      const userId = insertId(result);
      const token = await sdk.createSessionToken(openId, { name: input.name, expiresInMs: SESSION_TTL_MS });
      await persistSession(db, userId, token, ctx);
      ctx.res.cookie(COOKIE_NAME, token, { ...getSessionCookieOptions(ctx.req), secure: ctx.req.protocol === "https", sameSite: "lax", maxAge: 1000 * 60 * 60 * 24 * 365 });
      await audit(userId, "REGISTERED", "USER", userId);
      return { user: { id: userId, name: input.name.trim(), email, phone: input.phone ?? null }, authenticated: true };
    }),
    login: publicProcedure.input(z.object({ email: z.string().email(), password: z.string().min(8) })).mutation(async ({ input, ctx }) => {
      const db = await getDb(); if (!db) throw new Error("Database is not available");
      const result = await db.select().from(users).where(eq(users.email, input.email.trim().toLowerCase())).limit(1);
      const user = result[0];
      if (!user?.passwordHash || !user.isActive || !verifyPassword(input.password, user.passwordHash)) throw new Error("Invalid email or password");
      await db.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, user.id));
      const token = await sdk.createSessionToken(user.openId, { name: user.name ?? user.email ?? "SBT User", expiresInMs: SESSION_TTL_MS });
      await persistSession(db, user.id, token, ctx);
      ctx.res.cookie(COOKIE_NAME, token, { ...getSessionCookieOptions(ctx.req), secure: ctx.req.protocol === "https", sameSite: "lax", maxAge: 1000 * 60 * 60 * 24 * 365 });
      return { user: { id: user.id, name: user.name, email: user.email, role: user.role }, authenticated: true };
    }),
    logout: publicProcedure.mutation(async ({ ctx }) => { const db = await getDb(); const raw = ctx.req.cookies?.[COOKIE_NAME] ?? (ctx.req.headers.authorization?.startsWith("Bearer ") ? ctx.req.headers.authorization.slice(7) : undefined); if (db && raw) await db.update(authSessions).set({ revokedAt: new Date() }).where(eq(authSessions.tokenHash, hashToken(raw))); ctx.res.clearCookie(COOKIE_NAME, { ...getSessionCookieOptions(ctx.req), secure: ctx.req.protocol === "https", maxAge: -1 }); return { success: true }; }),
    sessions: protectedProcedure.query(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); return db.select({ id: authSessions.id, createdAt: authSessions.createdAt, lastUsedAt: authSessions.lastUsedAt, expiresAt: authSessions.expiresAt, revokedAt: authSessions.revokedAt, userAgent: authSessions.userAgent, ipAddress: authSessions.ipAddress }).from(authSessions).where(eq(authSessions.userId, ctx.user.id)); }),
    revokeSession: protectedProcedure.input(z.object({ id: z.string().uuid() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); await db.update(authSessions).set({ revokedAt: new Date() }).where(and(eq(authSessions.id, input.id), eq(authSessions.userId, ctx.user.id))); return { success: true }; }),
    revokeAllSessions: protectedProcedure.mutation(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); await db.update(authSessions).set({ revokedAt: new Date() }).where(eq(authSessions.userId, ctx.user.id)); return { success: true }; }),
    requestEmailVerification: protectedProcedure.mutation(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const raw = createRawToken(); await db.insert(emailVerificationTokens).values({ id: randomUUID(), userId: ctx.user.id, tokenHash: hashToken(raw), expiresAt: new Date(Date.now() + VERIFICATION_TTL_MS) }); return { success: true, token: process.env.NODE_ENV === "production" ? undefined : raw }; }),
    verifyEmail: publicProcedure.input(z.object({ token: z.string().min(20) })).mutation(async ({ input }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const row = (await db.select().from(emailVerificationTokens).where(eq(emailVerificationTokens.tokenHash, hashToken(input.token))).limit(1))[0]; if (!row || row.usedAt || isExpired(row.expiresAt)) throw new Error("Invalid or expired verification token"); await db.update(emailVerificationTokens).set({ usedAt: new Date() }).where(eq(emailVerificationTokens.id, row.id)); await db.update(users).set({ emailVerifiedAt: new Date() }).where(eq(users.id, row.userId)); return { success: true }; }),
    requestPasswordReset: publicProcedure.input(z.object({ email: z.string().email() })).mutation(async ({ input }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const user = (await db.select().from(users).where(eq(users.email, input.email.trim().toLowerCase())).limit(1))[0]; if (!user) return { success: true }; const raw = createRawToken(); await db.insert(passwordResetTokens).values({ id: randomUUID(), userId: user.id, tokenHash: hashToken(raw), expiresAt: new Date(Date.now() + RESET_TTL_MS) }); return { success: true, token: process.env.NODE_ENV === "production" ? undefined : raw }; }),
    resetPassword: publicProcedure.input(z.object({ token: z.string().min(20), password: z.string().min(8).max(128) })).mutation(async ({ input }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const row = (await db.select().from(passwordResetTokens).where(eq(passwordResetTokens.tokenHash, hashToken(input.token))).limit(1))[0]; if (!row || row.usedAt || isExpired(row.expiresAt)) throw new Error("Invalid or expired reset token"); await db.update(passwordResetTokens).set({ usedAt: new Date() }).where(eq(passwordResetTokens.id, row.id)); await db.update(users).set({ passwordHash: hashPassword(input.password) }).where(eq(users.id, row.userId)); await db.update(authSessions).set({ revokedAt: new Date() }).where(eq(authSessions.userId, row.userId)); return { success: true }; }),
    changePassword: protectedProcedure.input(z.object({ currentPassword: z.string().min(8), newPassword: z.string().min(8).max(128) })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const user = (await db.select().from(users).where(eq(users.id, ctx.user.id)).limit(1))[0]; if (!user?.passwordHash || !verifyPassword(input.currentPassword, user.passwordHash)) throw new Error("Current password is incorrect"); await db.update(users).set({ passwordHash: hashPassword(input.newPassword) }).where(eq(users.id, user.id)); return { success: true }; }),
    requestOtp: protectedProcedure.input(z.object({ channel: z.enum(["development", "email", "sms"]).default("development") })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const code = createOtpCode(); await db.insert(otpChallenges).values({ id: randomUUID(), userId: ctx.user.id, channel: input.channel, codeHash: hashToken(code), expiresAt: new Date(Date.now() + OTP_TTL_MS) }); return { success: true, challenge: process.env.NODE_ENV === "production" ? undefined : code }; }),
    verifyOtp: protectedProcedure.input(z.object({ code: z.string().regex(/^\d{6}$/) })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const row = (await db.select().from(otpChallenges).where(eq(otpChallenges.userId, ctx.user.id)).orderBy(desc(otpChallenges.createdAt)).limit(1))[0]; if (!row || row.consumedAt || isExpired(row.expiresAt) || row.attempts >= 5) throw new Error("Invalid or expired OTP"); if (hashToken(input.code) !== row.codeHash) { await db.update(otpChallenges).set({ attempts: row.attempts + 1 }).where(eq(otpChallenges.id, row.id)); throw new Error("Invalid or expired OTP"); } await db.update(otpChallenges).set({ consumedAt: new Date() }).where(eq(otpChallenges.id, row.id)); return { success: true }; }),
    enableMfa: protectedProcedure.mutation(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); await db.update(users).set({ mfaEnabled: true }).where(eq(users.id, ctx.user.id)); return { success: true }; }),
    disableMfa: protectedProcedure.mutation(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); await db.update(users).set({ mfaEnabled: false }).where(eq(users.id, ctx.user.id)); return { success: true }; }),
  }),
  profile: router({
    get: protectedProcedure.query(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); return (await db.select().from(users).where(eq(users.id, await currentUserId(ctx))).limit(1))[0]; }),
    update: protectedProcedure.input(z.object({ name: z.string().min(2).max(160).optional(), phone: z.string().max(32).nullable().optional() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const id = await currentUserId(ctx); await db.update(users).set(input).where(eq(users.id, id)); await audit(id, "UPDATED", "USER", id); return (await db.select().from(users).where(eq(users.id, id)).limit(1))[0]; }),
  }),
  organizations: router({
    list: protectedProcedure.query(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const id = await currentUserId(ctx); return db.select().from(organizations).where(eq(organizations.ownerId, id)).orderBy(desc(organizations.createdAt)); }),
    create: protectedProcedure.input(z.object({ name: z.string().min(2).max(180), description: z.string().max(2000).optional() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const ownerId = await currentUserId(ctx); const result = await db.insert(organizations).values({ ownerId, name: input.name.trim(), description: input.description }); const id = insertId(result); await audit(ownerId, "CREATED", "ORGANIZATION", id); return (await db.select().from(organizations).where(eq(organizations.id, id)).limit(1))[0]; }),
    updateStatus: protectedProcedure.input(z.object({ id: z.number(), status: z.enum(statusValues) })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const ownerId = await currentUserId(ctx); await db.update(organizations).set({ status: input.status }).where(and(eq(organizations.id, input.id), eq(organizations.ownerId, ownerId))); await audit(ownerId, "STATUS_CHANGED", "ORGANIZATION", input.id, input); return { success: true }; }),
  }),
  stores: router({
    list: protectedProcedure.input(z.object({ organizationId: z.number().optional() }).optional()).query(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const id = await currentUserId(ctx); const owned = await db.select({ id: organizations.id }).from(organizations).where(eq(organizations.ownerId, id)); const ids = owned.map(x => x.id); if (input?.organizationId && !ids.includes(input.organizationId)) throw new Error("Organization access denied"); if (!ids.length) return []; return db.select().from(stores).where(input?.organizationId ? eq(stores.organizationId, input.organizationId) : sql`${stores.organizationId} in (${sql.join(ids.map(x => sql`${x}`), sql`, `)})`); }),
    create: protectedProcedure.input(z.object({ organizationId: z.number(), name: z.string().min(2).max(180), description: z.string().max(2000).optional() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const ownerId = await currentUserId(ctx); const org = await db.select().from(organizations).where(and(eq(organizations.id, input.organizationId), eq(organizations.ownerId, ownerId))).limit(1); if (!org[0]) throw new Error("Organization access denied"); const result = await db.insert(stores).values({ organizationId: input.organizationId, name: input.name.trim(), description: input.description }); const id = insertId(result); await audit(ownerId, "CREATED", "STORE", id); return (await db.select().from(stores).where(eq(stores.id, id)).limit(1))[0]; }),
  }),
  categories: router({
    list: publicProcedure.query(async () => { const db = await getDb(); if (!db) throw new Error("Database is not available"); return db.select().from(categories).where(eq(categories.isActive, true)).orderBy(categories.name); }),
    create: adminProcedure.input(z.object({ name: z.string().min(2).max(180), parentId: z.number().optional() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const result = await db.insert(categories).values(input); const id = insertId(result); await audit(ctx.user.id, "CREATED", "CATEGORY", id); return (await db.select().from(categories).where(eq(categories.id, id)).limit(1))[0]; }),
  }),
  products: router({
    list: publicProcedure.input(z.object({ q: z.string().optional(), status: z.enum(statusValues).optional(), storeId: z.number().optional() }).optional()).query(async ({ input }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const filters = []; if (input?.status) filters.push(eq(products.status, input.status)); else filters.push(eq(products.status, "ACTIVE")); if (input?.storeId) filters.push(eq(products.storeId, input.storeId)); if (input?.q) filters.push(like(products.name, `%${input.q}%`)); return db.select().from(products).where(and(...filters)).orderBy(desc(products.createdAt)); }),
    get: publicProcedure.input(idInput).query(async ({ input }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); return (await db.select().from(products).where(eq(products.id, input.id)).limit(1))[0] ?? null; }),
    create: protectedProcedure.input(z.object({ organizationId: z.number(), storeId: z.number(), categoryId: z.number().optional(), name: z.string().min(2).max(255), sku: z.string().min(2).max(120), description: z.string().max(5000).optional(), price: z.coerce.number().positive(), inventory: z.number().int().min(0).default(0) })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const ownerId = await currentUserId(ctx); const org = await db.select().from(organizations).where(and(eq(organizations.id, input.organizationId), eq(organizations.ownerId, ownerId))).limit(1); if (!org[0]) throw new Error("Organization access denied"); const result = await db.insert(products).values({ ...input, price: input.price.toFixed(2) }); const id = insertId(result); await audit(ownerId, "CREATED", "PRODUCT", id); return (await db.select().from(products).where(eq(products.id, id)).limit(1))[0]; }),
    updateStatus: protectedProcedure.input(z.object({ id: z.number(), status: z.enum(statusValues) })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const ownerId = await currentUserId(ctx); const owned = await db.select({ productId: products.id }).from(products).innerJoin(organizations, eq(products.organizationId, organizations.id)).where(and(eq(products.id, input.id), eq(organizations.ownerId, ownerId))).limit(1); if (!owned[0]) throw new Error("Product access denied"); await db.update(products).set({ status: input.status }).where(eq(products.id, input.id)); await audit(ownerId, "STATUS_CHANGED", "PRODUCT", input.id, input); return { success: true }; }),
  }),
  cart: router({
    list: protectedProcedure.query(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); return db.select({ cart: cartItems, product: products }).from(cartItems).innerJoin(products, eq(cartItems.productId, products.id)).where(eq(cartItems.userId, await currentUserId(ctx))); }),
    add: protectedProcedure.input(z.object({ productId: z.number(), quantity: z.number().int().min(1).max(99).default(1) })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const userId = await currentUserId(ctx); const product = (await db.select().from(products).where(and(eq(products.id, input.productId), eq(products.status, "ACTIVE"))).limit(1))[0]; if (!product) throw new Error("Product is not available"); const existing = (await db.select().from(cartItems).where(and(eq(cartItems.userId, userId), eq(cartItems.productId, input.productId))).limit(1))[0]; if (existing) await db.update(cartItems).set({ quantity: existing.quantity + input.quantity }).where(eq(cartItems.id, existing.id)); else await db.insert(cartItems).values({ userId, productId: input.productId, quantity: input.quantity }); return { success: true }; }),
    update: protectedProcedure.input(z.object({ id: z.number(), quantity: z.number().int().min(1).max(99) })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); await db.update(cartItems).set({ quantity: input.quantity }).where(and(eq(cartItems.id, input.id), eq(cartItems.userId, await currentUserId(ctx)))); return { success: true }; }),
    remove: protectedProcedure.input(idInput).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); await db.delete(cartItems).where(and(eq(cartItems.id, input.id), eq(cartItems.userId, await currentUserId(ctx)))); return { success: true }; }),
    clear: protectedProcedure.mutation(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); await db.delete(cartItems).where(eq(cartItems.userId, await currentUserId(ctx))); return { success: true }; }),
  }),
  wishlist: router({
    list: protectedProcedure.query(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); return db.select({ wishlist: wishlists, product: products }).from(wishlists).innerJoin(products, eq(wishlists.productId, products.id)).where(eq(wishlists.userId, await currentUserId(ctx))); }),
    toggle: protectedProcedure.input(z.object({ productId: z.number() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const userId = await currentUserId(ctx); const existing = (await db.select().from(wishlists).where(and(eq(wishlists.userId, userId), eq(wishlists.productId, input.productId))).limit(1))[0]; if (existing) { await db.delete(wishlists).where(eq(wishlists.id, existing.id)); return { saved: false }; } await db.insert(wishlists).values({ userId, productId: input.productId }); return { saved: true }; }),
  }),
  addresses: router({
    list: protectedProcedure.query(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); return db.select().from(addresses).where(eq(addresses.userId, await currentUserId(ctx))); }),
    create: protectedProcedure.input(z.object({ label: z.string().min(1).max(80), recipientName: z.string().min(2).max(160), phone: z.string().min(7).max(32), line1: z.string().min(3).max(255), line2: z.string().max(255).optional(), city: z.string().min(2), state: z.string().min(2), postalCode: z.string().min(3).max(20), country: z.string().default("India"), isDefault: z.boolean().default(false) })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const userId = await currentUserId(ctx); if (input.isDefault) await db.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, userId)); const result = await db.insert(addresses).values({ ...input, userId }); return { id: insertId(result) }; }),
  }),
  orders: router({
    list: protectedProcedure.query(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); return db.select().from(orders).where(eq(orders.userId, await currentUserId(ctx))).orderBy(desc(orders.createdAt)); }),
    create: protectedProcedure.input(z.object({ addressId: z.number() })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const userId = await currentUserId(ctx); const address = (await db.select().from(addresses).where(and(eq(addresses.id, input.addressId), eq(addresses.userId, userId))).limit(1))[0]; if (!address) throw new Error("Address not found"); const items = await db.select({ cart: cartItems, product: products }).from(cartItems).innerJoin(products, eq(cartItems.productId, products.id)).where(eq(cartItems.userId, userId)); if (!items.length) throw new Error("Cart is empty"); for (const item of items) if (item.cart.quantity > item.product.inventory) throw new Error(`Insufficient inventory for ${item.product.name}`); const total = items.reduce((sum, item) => sum + Number(item.product.price) * item.cart.quantity, 0); const result = await db.insert(orders).values({ userId, addressId: input.addressId, total: total.toFixed(2) }); const orderId = insertId(result); for (const item of items) { await db.insert(orderItems).values({ orderId, productId: item.product.id, quantity: item.cart.quantity, unitPrice: String(item.product.price) }); await db.update(products).set({ inventory: item.product.inventory - item.cart.quantity }).where(eq(products.id, item.product.id)); } await db.delete(cartItems).where(eq(cartItems.userId, userId)); await notify(userId, "Order placed", `Order #${orderId} has been created successfully.`); await audit(userId, "CREATED", "ORDER", orderId); return (await db.select().from(orders).where(eq(orders.id, orderId)).limit(1))[0]; }),
    updateStatus: protectedProcedure.input(z.object({ id: z.number(), status: z.enum(orderStatusValues) })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const userId = await currentUserId(ctx); const order = (await db.select().from(orders).where(eq(orders.id, input.id)).limit(1))[0]; if (!order || (order.userId !== userId && ctx.user.role !== "admin")) throw new Error("Order access denied"); await db.update(orders).set({ status: input.status }).where(eq(orders.id, input.id)); await notify(order.userId, "Order updated", `Order #${order.id} is now ${input.status.toLowerCase()}.`); return { success: true }; }),
  }),
  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); return db.select().from(notifications).where(eq(notifications.userId, await currentUserId(ctx))).orderBy(desc(notifications.createdAt)); }),
    markRead: protectedProcedure.input(idInput).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); await db.update(notifications).set({ isRead: true }).where(and(eq(notifications.id, input.id), eq(notifications.userId, await currentUserId(ctx)))); return { success: true }; }),
  }),
  support: router({
    list: protectedProcedure.query(async ({ ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); return db.select().from(supportTickets).where(eq(supportTickets.userId, await currentUserId(ctx))).orderBy(desc(supportTickets.createdAt)); }),
    create: protectedProcedure.input(z.object({ subject: z.string().min(3).max(180), message: z.string().min(5).max(5000) })).mutation(async ({ input, ctx }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const userId = await currentUserId(ctx); const result = await db.insert(supportTickets).values({ ...input, userId }); const id = insertId(result); await audit(userId, "CREATED", "SUPPORT_TICKET", id); return { id, status: "OPEN" as const }; }),
  }),
  admin: router({
    stats: adminProcedure.query(async () => { const db = await getDb(); if (!db) throw new Error("Database is not available"); const [[userCount], [orgCount], [storeCount], [productCount], [orderCount]] = await Promise.all([db.select({ count: sql<number>`count(*)` }).from(users), db.select({ count: sql<number>`count(*)` }).from(organizations), db.select({ count: sql<number>`count(*)` }).from(stores), db.select({ count: sql<number>`count(*)` }).from(products), db.select({ count: sql<number>`count(*)` }).from(orders)]); return { users: Number(userCount.count), organizations: Number(orgCount.count), stores: Number(storeCount.count), products: Number(productCount.count), orders: Number(orderCount.count) }; }),
    audit: adminProcedure.input(z.object({ limit: z.number().int().min(1).max(200).default(50) }).optional()).query(async ({ input }) => { const db = await getDb(); if (!db) throw new Error("Database is not available"); return db.select().from(auditEvents).orderBy(desc(auditEvents.createdAt)).limit(input?.limit ?? 50); }),
  }),
});

export type AppRouter = typeof appRouter;
