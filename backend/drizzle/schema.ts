import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 128 }).notNull().unique(),
  name: varchar("name", { length: 160 }),
  email: varchar("email", { length: 320 }).unique(),
  phone: varchar("phone", { length: 32 }),
  passwordHash: varchar("passwordHash", { length: 255 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  teamRole: varchar("teamRole", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "seller"]).default("user").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  emailVerifiedAt: timestamp("emailVerifiedAt"),
  mfaEnabled: boolean("mfaEnabled").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const authSessions = mysqlTable("authSessions", {
  id: varchar("id", { length: 36 }).primaryKey(), userId: int("userId").notNull(),
  tokenHash: varchar("tokenHash", { length: 64 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(), lastUsedAt: timestamp("lastUsedAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt").notNull(), revokedAt: timestamp("revokedAt"), userAgent: varchar("userAgent", { length: 500 }), ipAddress: varchar("ipAddress", { length: 64 }),
});

export const emailVerificationTokens = mysqlTable("emailVerificationTokens", {
  id: varchar("id", { length: 36 }).primaryKey(), userId: int("userId").notNull(), tokenHash: varchar("tokenHash", { length: 64 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(), usedAt: timestamp("usedAt"), createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const passwordResetTokens = mysqlTable("passwordResetTokens", {
  id: varchar("id", { length: 36 }).primaryKey(), userId: int("userId").notNull(), tokenHash: varchar("tokenHash", { length: 64 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(), usedAt: timestamp("usedAt"), createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const otpChallenges = mysqlTable("otpChallenges", {
  id: varchar("id", { length: 36 }).primaryKey(), userId: int("userId").notNull(), channel: varchar("channel", { length: 32 }).notNull(),
  codeHash: varchar("codeHash", { length: 64 }).notNull(), attempts: int("attempts").default(0).notNull(), expiresAt: timestamp("expiresAt").notNull(), consumedAt: timestamp("consumedAt"), createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const organizations = mysqlTable("organizations", {
  id: int("id").autoincrement().primaryKey(), ownerId: int("ownerId").notNull(),
  name: varchar("name", { length: 180 }).notNull(), description: text("description"),
  status: mysqlEnum("status", ["DRAFT", "PENDING_REVIEW", "ACTIVE", "REJECTED", "SUSPENDED"]).default("DRAFT").notNull(),
  legalName: varchar("legalName", { length: 255 }), taxId: varchar("taxId", { length: 80 }), businessType: varchar("businessType", { length: 100 }),
  authorizedPerson: varchar("authorizedPerson", { length: 160 }), payoutDetails: text("payoutDetails"), rejectionReason: text("rejectionReason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const organizationMembers = mysqlTable("organizationMembers", {
  id: int("id").autoincrement().primaryKey(), organizationId: int("organizationId").notNull(), userId: int("userId").notNull(),
  role: mysqlEnum("role", ["OWNER", "ADMIN", "STORE_MANAGER", "PRODUCT_MANAGER", "VIEWER"]).default("VIEWER").notNull(),
  status: mysqlEnum("status", ["ACTIVE", "SUSPENDED"]).default("ACTIVE").notNull(), createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const organizationInvitations = mysqlTable("organizationInvitations", {
  id: varchar("id", { length: 36 }).primaryKey(), organizationId: int("organizationId").notNull(), invitedBy: int("invitedBy").notNull(),
  email: varchar("email", { length: 320 }).notNull(), role: mysqlEnum("role", ["ADMIN", "STORE_MANAGER", "PRODUCT_MANAGER", "VIEWER"]).notNull(),
  tokenHash: varchar("tokenHash", { length: 64 }).notNull().unique(), expiresAt: timestamp("expiresAt").notNull(), acceptedAt: timestamp("acceptedAt"), createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const verificationSubmissions = mysqlTable("verificationSubmissions", {
  id: int("id").autoincrement().primaryKey(), organizationId: int("organizationId").notNull(), submittedBy: int("submittedBy").notNull(),
  status: mysqlEnum("status", ["DRAFT", "SUBMITTED", "APPROVED", "REJECTED"]).default("DRAFT").notNull(), notes: text("notes"), rejectionReason: text("rejectionReason"), reviewedBy: int("reviewedBy"), reviewedAt: timestamp("reviewedAt"), createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const verificationDocuments = mysqlTable("verificationDocuments", {
  id: int("id").autoincrement().primaryKey(), submissionId: int("submissionId").notNull(), documentType: varchar("documentType", { length: 80 }).notNull(), storageKey: varchar("storageKey", { length: 500 }).notNull(), originalName: varchar("originalName", { length: 255 }).notNull(), mimeType: varchar("mimeType", { length: 120 }).notNull(), status: mysqlEnum("status", ["PENDING", "ACCEPTED", "REJECTED"]).default("PENDING").notNull(), createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const stores = mysqlTable("stores", {
  id: int("id").autoincrement().primaryKey(), organizationId: int("organizationId").notNull(),
  name: varchar("name", { length: 180 }).notNull(), description: text("description"),
  status: mysqlEnum("status", ["DRAFT", "PENDING_REVIEW", "ACTIVE", "REJECTED", "SUSPENDED"]).default("DRAFT").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(), name: varchar("name", { length: 180 }).notNull().unique(),
  parentId: int("parentId"), isActive: boolean("isActive").default(true).notNull(),
});

export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(), organizationId: int("organizationId").notNull(), storeId: int("storeId").notNull(), categoryId: int("categoryId"),
  name: varchar("name", { length: 255 }).notNull(), sku: varchar("sku", { length: 120 }).notNull().unique(), description: text("description"),
  price: decimal("price", { precision: 12, scale: 2 }).notNull(), inventory: int("inventory").default(0).notNull(),
  status: mysqlEnum("status", ["DRAFT", "PENDING_REVIEW", "ACTIVE", "REJECTED", "SUSPENDED"]).default("DRAFT").notNull(), approvalNote: text("approvalNote"),
  createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const productVariants = mysqlTable("productVariants", {
  id: int("id").autoincrement().primaryKey(), productId: int("productId").notNull(), sku: varchar("sku", { length: 120 }).notNull().unique(), name: varchar("name", { length: 180 }).notNull(), attributes: text("attributes"), price: decimal("price", { precision: 12, scale: 2 }).notNull(), stock: int("stock").default(0).notNull(), isActive: boolean("isActive").default(true).notNull(), createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const inventoryMovements = mysqlTable("inventoryMovements", {
  id: int("id").autoincrement().primaryKey(), productId: int("productId").notNull(), variantId: int("variantId"), quantityDelta: int("quantityDelta").notNull(), reason: varchar("reason", { length: 120 }).notNull(), actorId: int("actorId"), referenceType: varchar("referenceType", { length: 80 }), referenceId: int("referenceId"), createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const mediaAssets = mysqlTable("mediaAssets", {
  id: int("id").autoincrement().primaryKey(), ownerId: int("ownerId").notNull(), organizationId: int("organizationId"), productId: int("productId"), storageKey: varchar("storageKey", { length: 500 }).notNull(), originalName: varchar("originalName", { length: 255 }).notNull(), mimeType: varchar("mimeType", { length: 120 }).notNull(), sizeBytes: int("sizeBytes").notNull(), visibility: mysqlEnum("visibility", ["PRIVATE", "PUBLIC"]).default("PRIVATE").notNull(), status: mysqlEnum("status", ["PENDING", "READY", "REJECTED", "DELETED"]).default("PENDING").notNull(), createdAt: timestamp("createdAt").defaultNow().notNull(), deletedAt: timestamp("deletedAt"),
});

export const addresses = mysqlTable("addresses", {
  id: int("id").autoincrement().primaryKey(), userId: int("userId").notNull(), label: varchar("label", { length: 80 }).notNull(),
  recipientName: varchar("recipientName", { length: 160 }).notNull(), phone: varchar("phone", { length: 32 }).notNull(), line1: varchar("line1", { length: 255 }).notNull(), line2: varchar("line2", { length: 255 }), city: varchar("city", { length: 120 }).notNull(), state: varchar("state", { length: 120 }).notNull(), postalCode: varchar("postalCode", { length: 20 }).notNull(), country: varchar("country", { length: 80 }).default("India").notNull(), isDefault: boolean("isDefault").default(false).notNull(),
});

export const cartItems = mysqlTable("cartItems", { id: int("id").autoincrement().primaryKey(), userId: int("userId").notNull(), productId: int("productId").notNull(), quantity: int("quantity").default(1).notNull(), createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull() });
export const wishlists = mysqlTable("wishlists", { id: int("id").autoincrement().primaryKey(), userId: int("userId").notNull(), productId: int("productId").notNull(), createdAt: timestamp("createdAt").defaultNow().notNull() });

export const orders = mysqlTable("orders", { id: int("id").autoincrement().primaryKey(), userId: int("userId").notNull(), addressId: int("addressId").notNull(), total: decimal("total", { precision: 12, scale: 2 }).notNull(), status: mysqlEnum("status", ["PENDING", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"]).default("PENDING").notNull(), paymentStatus: mysqlEnum("paymentStatus", ["PENDING", "PAID", "FAILED", "REFUNDED"]).default("PENDING").notNull(), createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull() });
export const orderItems = mysqlTable("orderItems", { id: int("id").autoincrement().primaryKey(), orderId: int("orderId").notNull(), productId: int("productId").notNull(), quantity: int("quantity").notNull(), unitPrice: decimal("unitPrice", { precision: 12, scale: 2 }).notNull() });
export const notifications = mysqlTable("notifications", { id: int("id").autoincrement().primaryKey(), userId: int("userId").notNull(), title: varchar("title", { length: 180 }).notNull(), message: text("message").notNull(), isRead: boolean("isRead").default(false).notNull(), createdAt: timestamp("createdAt").defaultNow().notNull() });
export const supportTickets = mysqlTable("supportTickets", { id: int("id").autoincrement().primaryKey(), userId: int("userId").notNull(), subject: varchar("subject", { length: 180 }).notNull(), message: text("message").notNull(), status: mysqlEnum("status", ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]).default("OPEN").notNull(), createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull() });
export const auditEvents = mysqlTable("auditEvents", { id: int("id").autoincrement().primaryKey(), actorId: int("actorId"), action: varchar("action", { length: 120 }).notNull(), resourceType: varchar("resourceType", { length: 80 }).notNull(), resourceId: int("resourceId"), metadata: text("metadata"), createdAt: timestamp("createdAt").defaultNow().notNull() });

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
