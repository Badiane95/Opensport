import { eq, and, gte, lte, desc, asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users,
  equipments,
  schoolReservations,
  punctualReservations,
  pricing,
  environmentalMetrics,
  notifications,
  timeSlots,
  cancellations,
  alternativeSlots
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "organizationName", "phone", "address"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (user.userType !== undefined) {
      values.userType = user.userType;
      updateSet.userType = user.userType;
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Equipment queries
export async function getAllEquipments() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(equipments).where(eq(equipments.isActive, true));
}

export async function getEquipmentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(equipments).where(eq(equipments.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Time slots queries
export async function getAllTimeSlots() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(timeSlots).orderBy(asc(timeSlots.dayOfWeek), asc(timeSlots.startTime));
}

export async function getTimeSlotById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(timeSlots).where(eq(timeSlots.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// School reservations queries
export async function getSchoolReservationsBySchoolId(schoolId: number, schoolYear?: string) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(schoolReservations.schoolId, schoolId)];
  if (schoolYear) {
    conditions.push(eq(schoolReservations.schoolYear, schoolYear));
  }

  return await db.select().from(schoolReservations).where(and(...conditions));
}

export async function getSchoolReservationsByEquipment(equipmentId: number, schoolYear: string) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(schoolReservations)
    .where(and(
      eq(schoolReservations.equipmentId, equipmentId),
      eq(schoolReservations.schoolYear, schoolYear)
    ));
}

// Punctual reservations queries
export async function getPunctualReservationsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(punctualReservations)
    .where(eq(punctualReservations.userId, userId))
    .orderBy(desc(punctualReservations.reservationDate));
}

export async function getPunctualReservationsByEquipmentAndDate(equipmentId: number, date: Date) {
  const db = await getDb();
  if (!db) return [];

  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  return await db.select().from(punctualReservations)
    .where(and(
      eq(punctualReservations.equipmentId, equipmentId),
      gte(punctualReservations.reservationDate, startOfDay),
      lte(punctualReservations.reservationDate, endOfDay),
      eq(punctualReservations.status, 'confirmed')
    ));
}

// Pricing queries
export async function getPricingByEquipmentAndUserType(equipmentId: number, userType: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(pricing)
    .where(and(
      eq(pricing.equipmentId, equipmentId),
      eq(pricing.userType, userType as any)
    ))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Environmental metrics queries
export async function getEnvironmentalMetricsByEquipmentAndDate(equipmentId: number, date: Date) {
  const db = await getDb();
  if (!db) return undefined;

  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const result = await db.select().from(environmentalMetrics)
    .where(and(
      eq(environmentalMetrics.equipmentId, equipmentId),
      gte(environmentalMetrics.metricDate, startOfDay),
      lte(environmentalMetrics.metricDate, endOfDay)
    ))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getEnvironmentalMetricsByEquipmentAndDateRange(
  equipmentId: number,
  startDate: Date,
  endDate: Date
) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(environmentalMetrics)
    .where(and(
      eq(environmentalMetrics.equipmentId, equipmentId),
      gte(environmentalMetrics.metricDate, startDate),
      lte(environmentalMetrics.metricDate, endDate)
    ))
    .orderBy(asc(environmentalMetrics.metricDate));
}

// Notifications queries
export async function getNotificationsByUser(userId: number, limit: number = 10) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

export async function getUnreadNotifications(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(notifications)
    .where(and(
      eq(notifications.userId, userId),
      eq(notifications.isRead, false)
    ))
    .orderBy(desc(notifications.createdAt));
}

// Cancellations queries
export async function getCancellationsByReservationId(reservationId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(cancellations)
    .where(eq(cancellations.reservationId, reservationId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Alternative slots queries
export async function getAlternativeSlotsByCancellation(cancellationId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(alternativeSlots)
    .where(eq(alternativeSlots.cancellationId, cancellationId));
}
