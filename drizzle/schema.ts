import { 
  int, 
  mysqlEnum, 
  mysqlTable, 
  text, 
  timestamp, 
  varchar,
  decimal,
  boolean,
  datetime,
  json,
  foreignKey
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with role-based access control for different user types.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "school", "municipality"]).default("user").notNull(),
  userType: mysqlEnum("userType", ["individual", "school", "company", "municipality"]).default("individual").notNull(),
  organizationName: text("organizationName"),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Sports equipment/facilities table
 */
export const equipments = mysqlTable("equipments", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["gymnasium", "pool", "football_field", "basketball_court", "stadium", "multisports_hall"]).notNull(),
  address: text("address").notNull(),
  capacity: int("capacity"),
  description: text("description"),
  openingHours: json("openingHours"), // JSON: { monday: "08:00-22:00", ... }
  electricityConsumption: decimal("electricityConsumption", { precision: 10, scale: 2 }), // kWh per day
  waterConsumption: decimal("waterConsumption", { precision: 10, scale: 2 }), // m³ per day
  co2EmissionFactor: decimal("co2EmissionFactor", { precision: 10, scale: 4 }), // kg CO2 per kWh
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Equipment = typeof equipments.$inferSelect;
export type InsertEquipment = typeof equipments.$inferInsert;

/**
 * Time slots definition (e.g., morning, afternoon, evening)
 */
export const timeSlots = mysqlTable("timeSlots", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(), // "Lundi Matin", "Mardi Après-midi"
  dayOfWeek: int("dayOfWeek").notNull(), // 0-6 (Sunday-Saturday)
  startTime: varchar("startTime", { length: 5 }).notNull(), // "08:00"
  endTime: varchar("endTime", { length: 5 }).notNull(), // "12:00"
  slotType: mysqlEnum("slotType", ["morning", "afternoon", "evening", "full_day"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TimeSlot = typeof timeSlots.$inferSelect;
export type InsertTimeSlot = typeof timeSlots.$inferInsert;

/**
 * School annual reservations (fixed slots for entire school year)
 */
export const schoolReservations = mysqlTable("schoolReservations", {
  id: int("id").autoincrement().primaryKey(),
  schoolId: int("schoolId").notNull(),
  equipmentId: int("equipmentId").notNull(),
  timeSlot1Id: int("timeSlot1Id").notNull(), // First fixed slot per week
  timeSlot2Id: int("timeSlot2Id").notNull(), // Second fixed slot per week
  schoolYear: varchar("schoolYear", { length: 9 }).notNull(), // "2024-2025"
  startDate: datetime("startDate").notNull(),
  endDate: datetime("endDate").notNull(),
  status: mysqlEnum("status", ["pending", "confirmed", "cancelled"]).default("pending").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ([
  foreignKey({
    columns: [table.schoolId],
    foreignColumns: [users.id],
  }),
  foreignKey({
    columns: [table.equipmentId],
    foreignColumns: [equipments.id],
  }),
  foreignKey({
    columns: [table.timeSlot1Id],
    foreignColumns: [timeSlots.id],
  }),
  foreignKey({
    columns: [table.timeSlot2Id],
    foreignColumns: [timeSlots.id],
  }),
]));

export type SchoolReservation = typeof schoolReservations.$inferSelect;
export type InsertSchoolReservation = typeof schoolReservations.$inferInsert;

/**
 * Punctual reservations for individuals and companies
 */
export const punctualReservations = mysqlTable("punctualReservations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  equipmentId: int("equipmentId").notNull(),
  reservationDate: datetime("reservationDate").notNull(),
  startTime: varchar("startTime", { length: 5 }).notNull(), // "14:00"
  endTime: varchar("endTime", { length: 5 }).notNull(), // "16:00"
  durationMinutes: int("durationMinutes").notNull(),
  reservationType: mysqlEnum("reservationType", ["hourly", "half_day"]).notNull(),
  userType: mysqlEnum("userType", ["individual", "company"]).notNull(),
  status: mysqlEnum("status", ["pending", "confirmed", "cancelled"]).default("pending").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  paymentStatus: mysqlEnum("paymentStatus", ["unpaid", "paid", "refunded"]).default("unpaid").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ([
  foreignKey({
    columns: [table.userId],
    foreignColumns: [users.id],
  }),
  foreignKey({
    columns: [table.equipmentId],
    foreignColumns: [equipments.id],
  }),
]));

export type PunctualReservation = typeof punctualReservations.$inferSelect;
export type InsertPunctualReservation = typeof punctualReservations.$inferInsert;

/**
 * Pricing configuration by user type and equipment
 */
export const pricing = mysqlTable("pricing", {
  id: int("id").autoincrement().primaryKey(),
  equipmentId: int("equipmentId").notNull(),
  userType: mysqlEnum("userType", ["school", "individual", "company"]).notNull(),
  pricePerHour: decimal("pricePerHour", { precision: 10, scale: 2 }),
  pricePerHalfDay: decimal("pricePerHalfDay", { precision: 10, scale: 2 }),
  annualPrice: decimal("annualPrice", { precision: 10, scale: 2 }), // For schools
  discount: decimal("discount", { precision: 5, scale: 2 }).default("0"), // Percentage
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ([
  foreignKey({
    columns: [table.equipmentId],
    foreignColumns: [equipments.id],
    name: "pricing_equipmentId_fk",
  }),
]));

export type Pricing = typeof pricing.$inferSelect;
export type InsertPricing = typeof pricing.$inferInsert;

/**
 * Environmental metrics and consumption tracking
 */
export const environmentalMetrics = mysqlTable("environmentalMetrics", {
  id: int("id").autoincrement().primaryKey(),
  equipmentId: int("equipmentId").notNull(),
  metricDate: datetime("metricDate").notNull(),
  occupancyRate: decimal("occupancyRate", { precision: 5, scale: 2 }), // Percentage
  electricityConsumption: decimal("electricityConsumption", { precision: 10, scale: 2 }), // kWh
  waterConsumption: decimal("waterConsumption", { precision: 10, scale: 2 }), // m³
  co2Emissions: decimal("co2Emissions", { precision: 10, scale: 4 }), // kg CO2
  unusedSlots: int("unusedSlots"), // Number of unused time slots
  schoolReservations: int("schoolReservations"), // Count of school reservations
  punctualReservations: int("punctualReservations"), // Count of punctual reservations
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ([
  foreignKey({
    columns: [table.equipmentId],
    foreignColumns: [equipments.id],
  }),
]));

export type EnvironmentalMetric = typeof environmentalMetrics.$inferSelect;
export type InsertEnvironmentalMetric = typeof environmentalMetrics.$inferInsert;

/**
 * Notifications for users
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["reservation_reminder", "cancellation_alert", "alternative_slot_proposed", "system_alert"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  relatedReservationId: int("relatedReservationId"),
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  readAt: timestamp("readAt"),
}, (table) => ([
  foreignKey({
    columns: [table.userId],
    foreignColumns: [users.id],
  }),
]));

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Cancellation records for tracking and alternative slot proposals
 */
export const cancellations = mysqlTable("cancellations", {
  id: int("id").autoincrement().primaryKey(),
  reservationId: int("reservationId").notNull(),
  reservationType: mysqlEnum("reservationType", ["school", "punctual"]).notNull(),
  cancelledBy: int("cancelledBy").notNull(), // User ID
  reason: text("reason"),
  cancellationDate: datetime("cancellationDate").notNull(),
  alternativeProposed: boolean("alternativeProposed").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ([
  foreignKey({
    columns: [table.cancelledBy],
    foreignColumns: [users.id],
  }),
]));

export type Cancellation = typeof cancellations.$inferSelect;
export type InsertCancellation = typeof cancellations.$inferInsert;

/**
 * Alternative slot proposals after cancellation
 */
export const alternativeSlots = mysqlTable("alternativeSlots", {
  id: int("id").autoincrement().primaryKey(),
  cancellationId: int("cancellationId").notNull(),
  proposedEquipmentId: int("proposedEquipmentId").notNull(),
  proposedDate: datetime("proposedDate").notNull(),
  proposedStartTime: varchar("proposedStartTime", { length: 5 }).notNull(),
  proposedEndTime: varchar("proposedEndTime", { length: 5 }).notNull(),
  status: mysqlEnum("status", ["proposed", "accepted", "rejected"]).default("proposed").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  respondedAt: timestamp("respondedAt"),
}, (table) => ([
  foreignKey({
    columns: [table.cancellationId],
    foreignColumns: [cancellations.id],
  }),
  foreignKey({
    columns: [table.proposedEquipmentId],
    foreignColumns: [equipments.id],
  }),
]));

export type AlternativeSlot = typeof alternativeSlots.$inferSelect;
export type InsertAlternativeSlot = typeof alternativeSlots.$inferInsert;
