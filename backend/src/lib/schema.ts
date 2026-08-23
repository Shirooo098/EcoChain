import { relations, sql } from "drizzle-orm";
import { pgTable, text, timestamp, boolean, integer, index, uniqueIndex, check, doublePrecision } from "drizzle-orm/pg-core";

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
  role: text("role").default("user"),
  banned: boolean("banned").default(false),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires"),
  phoneNumber: text("phone_number").unique(),
  phoneNumberVerified: boolean("phone_number_verified").default(false),
  // Profile identity fields
  username: text("username").unique(),
  isVerified: boolean("is_verified").default(false),
  // Address fields (Philippines-style address)
  block: text("block"),
  lot: text("lot"),
  houseNo: text("house_no"),
  street: text("street"),
  barangay: text("barangay"),
  city: text("city"),
  stateOrProvince: text("state_or_province"),
  zipCode: text("zip_code"),

  pointsBalance: integer("points_balance").notNull().default(0),
  profileVisibility: text("profile_visibility").notNull().default("community"), 
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    impersonatedBy: text("impersonated_by"),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const auditLog = pgTable("audit_log", {
  id: text("id").primaryKey(),
  actorId: text("actor_id").notNull(),
  actorName: text("actor_name").notNull(),
  actorRole: text("actor_role").notNull(),
  actionType: text("action_type").notNull(),
  action: text("action").notNull(),
  target: text("target").notNull(),
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reward = pgTable(
  "reward",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    category: text("category").notNull(),
    points: integer("points").notNull(),
    quantity: integer("quantity").notNull().default(0),
    status: text("status").notNull().default("Draft"), 
    stockStatus: text("stock_status").notNull().default("In Stock"),
    description: text("description").default(""),
    image: text("image").default(""),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("reward_sortOrder_idx").on(table.sortOrder)]
);

export const announcement = pgTable(
  "announcement",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    target: text("target").notNull(),
    barangay: text("barangay"),
    sentById: text("sent_by_id"),
    sentByName: text("sent_by_name"),
    status: text("status").notNull().default("Draft"),
    sentAt: timestamp("sent_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    subtitle: text("subtitle"),
    priority: text("priority").notNull().default("medium"),
    startAt: timestamp("start_at"),
    endAt: timestamp("end_at"),
    slideDurationSeconds: integer("slide_duration_seconds").notNull().default(10),
    kioskIds: text("kiosk_ids").array(),
  },
  (table) => [
    // Mirrors the live DB CHECK constraints exactly — preserves existing 4 rows
    check(
      "announcement_date_range_check",
      sql`(${table.endAt} IS NULL) OR (${table.startAt} IS NULL) OR (${table.endAt} > ${table.startAt})`
    ),
    check(
      "announcement_priority_check",
      sql`${table.priority} = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text])`
    ),
  ]
);


export const cartItem = pgTable(
  "cart_item",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    rewardId: text("reward_id")
      .notNull()
      .references(() => reward.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("cart_item_userId_idx").on(table.userId),
    // one row per (user, reward) — Add to Cart increments this instead of duplicating rows
    uniqueIndex("cart_item_user_reward_unique").on(table.userId, table.rewardId),
  ]
);

export const redemption = pgTable(
  "redemption",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    claimCode: text("claim_code").notNull().unique(),
    totalPoints: integer("total_points").notNull(),
    status: text("status").notNull().default("pending_pickup"),
    pickupLocation: text("pickup_location"),
    redeemedAt: timestamp("redeemed_at").defaultNow().notNull(),
    expiresAt: timestamp("expires_at"),
    processedBy: text("processed_by"),            // NEW — admin user id who confirmed/rejected
    processedByName: text("processed_by_name"),    // NEW — snapshot for display, survives admin account changes
    processedAt: timestamp("processed_at"),        // NEW
  },
  (table) => [index("redemption_userId_idx").on(table.userId)]
);
export const redemptionItem = pgTable(
  "redemption_item",
  {
    id: text("id").primaryKey(),
    redemptionId: text("redemption_id")
      .notNull()
      .references(() => redemption.id, { onDelete: "cascade" }),
    rewardId: text("reward_id").references(() => reward.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    points: integer("points").notNull(),
    category: text("category"),
    image: text("image"),   // NEW — Cloudinary URL snapshot at redemption time
    quantity: integer("quantity").notNull(),
  },
  (table) => [index("redemption_item_redemptionId_idx").on(table.redemptionId)]
);

export const pointsTransaction = pgTable(
  "points_transaction",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    amount: integer("amount").notNull(), // negative for spends, positive for future grants/earns
    reason: text("reason").notNull(),    // "redemption", etc.
    referenceId: text("reference_id"),   // e.g. redemption.id
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("points_transaction_userId_idx").on(table.userId)]
);


export const kiosk = pgTable("kiosk", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),           // short display label, e.g. "G. Fernando St., Marikina City"
  address: text("address").notNull(),     // full address, used for geocoding + "Get directions"
  latitude: doublePrecision("latitude"),  // nullable — filled in by admin later, or geocoded client-side as fallback
  longitude: doublePrecision("longitude"),
  openTime: text("open_time").notNull().default("08:00"),  // 24h "HH:mm"
  closeTime: text("close_time").notNull().default("17:00"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});


export const systemSettings = pgTable("system_settings", {
  id: integer("id").primaryKey().default(1),
  organizationName: text("organization_name").notNull().default(""),
  contactEmail: text("contact_email").notNull().default(""),
  pointsToPesoRate: integer("points_to_peso_rate").notNull().default(1),
  timezone: text("timezone").notNull().default("Asia/Manila"),
  emailAlerts: boolean("email_alerts").notNull().default(true),
  pushNotifications: boolean("push_notifications").notNull().default(true),
  lowInventoryAlerts: boolean("low_inventory_alerts").notNull().default(true),
  weeklyDigest: boolean("weekly_digest").notNull().default(false),
  // New: maintenance mode
  maintenanceMode: boolean("maintenance_mode").notNull().default(false),
  maintenanceMessage: text("maintenance_message").notNull().default(
    "We're performing scheduled maintenance. Please check back soon."
  ),
  // New: registration & access
  allowPublicRegistration: boolean("allow_public_registration").notNull().default(true),
  requireEmailVerification: boolean("require_email_verification").notNull().default(false),
  defaultUserRole: text("default_user_role").notNull().default("user"),
  // New: session control
  sessionIdleTimeoutMinutes: integer("session_idle_timeout_minutes").notNull().default(60),
  // New: IP whitelist (admin panel access only, empty array = unrestricted)
  adminIpWhitelist: text("admin_ip_whitelist").array().notNull().default([]),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});


export const securityAuditLog = pgTable(
  "security_audit_log",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    eventType: text("event_type").notNull(), // "password_changed" | "new_device" | "email_verified" | ...
    label: text("label").notNull(),          // display text, e.g. "Password changed"
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("security_audit_log_userId_idx").on(table.userId),
    index("security_audit_log_createdAt_idx").on(table.createdAt),
  ]
);

export const feedback = pgTable(
  "feedback",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    message: text("message").notNull(),
    status: text("status").notNull().default("new"), // "new" | "reviewed" | "resolved"
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("feedback_userId_idx").on(table.userId)]
);