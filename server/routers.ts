import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import {
  getAllEquipments,
  getEquipmentById,
  getAllTimeSlots,
  getTimeSlotById,
  getSchoolReservationsBySchoolId,
  getSchoolReservationsByEquipment,
  getPunctualReservationsByUser,
  getPunctualReservationsByEquipmentAndDate,
  getPricingByEquipmentAndUserType,
  getEnvironmentalMetricsByEquipmentAndDateRange,
  getNotificationsByUser,
  getUnreadNotifications,
} from "./db";
import {
  equipments,
  schoolReservations,
  punctualReservations,
  pricing,
  environmentalMetrics,
  notifications,
  timeSlots,
  users,
} from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Equipment management
  equipment: router({
    list: publicProcedure.query(async () => {
      return await getAllEquipments();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getEquipmentById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        type: z.enum(["gymnasium", "pool", "football_field", "basketball_court", "stadium", "multisports_hall"]),
        address: z.string().min(1),
        capacity: z.number().optional(),
        description: z.string().optional(),
        electricityConsumption: z.number().optional(),
        waterConsumption: z.number().optional(),
        co2EmissionFactor: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Only admins and municipality can create equipment
        if (ctx.user.role !== "admin" && ctx.user.role !== "municipality") {
          throw new Error("Unauthorized");
        }

        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(equipments).values({
          name: input.name,
          type: input.type,
          address: input.address,
          capacity: input.capacity,
          description: input.description,
          electricityConsumption: input.electricityConsumption ? String(input.electricityConsumption) : undefined,
          waterConsumption: input.waterConsumption ? String(input.waterConsumption) : undefined,
          co2EmissionFactor: input.co2EmissionFactor ? String(input.co2EmissionFactor) : undefined,
        });

        return result;
      }),
  }),

  // Time slots management
  timeSlot: router({
    list: publicProcedure.query(async () => {
      return await getAllTimeSlots();
    }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        dayOfWeek: z.number().min(0).max(6),
        startTime: z.string().regex(/^\d{2}:\d{2}$/),
        endTime: z.string().regex(/^\d{2}:\d{2}$/),
        slotType: z.enum(["morning", "afternoon", "evening", "full_day"]),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin" && ctx.user.role !== "municipality") {
          throw new Error("Unauthorized");
        }

        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(timeSlots).values(input);
        return result;
      }),
  }),

  // School reservations
  schoolReservation: router({
    listBySchool: protectedProcedure
      .input(z.object({ schoolYear: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        if (ctx.user.userType !== "school" && ctx.user.role !== "admin" && ctx.user.role !== "municipality") {
          throw new Error("Unauthorized");
        }

        return await getSchoolReservationsBySchoolId(ctx.user.id, input.schoolYear);
      }),

    create: protectedProcedure
      .input(z.object({
        equipmentId: z.number(),
        timeSlot1Id: z.number(),
        timeSlot2Id: z.number(),
        schoolYear: z.string(),
        startDate: z.date(),
        endDate: z.date(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.userType !== "school") {
          throw new Error("Only schools can create annual reservations");
        }

        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(schoolReservations).values({
          schoolId: ctx.user.id,
          equipmentId: input.equipmentId,
          timeSlot1Id: input.timeSlot1Id,
          timeSlot2Id: input.timeSlot2Id,
          schoolYear: input.schoolYear,
          startDate: input.startDate,
          endDate: input.endDate,
          notes: input.notes,
          status: "pending",
        });

        return result;
      }),
  }),

  // Punctual reservations
  punctualReservation: router({
    listByUser: protectedProcedure.query(async ({ ctx }) => {
      return await getPunctualReservationsByUser(ctx.user.id);
    }),

    getAvailableSlots: publicProcedure
      .input(z.object({
        equipmentId: z.number(),
        date: z.date(),
      }))
      .query(async ({ input }) => {
        const reserved = await getPunctualReservationsByEquipmentAndDate(input.equipmentId, input.date);
        return reserved;
      }),

    create: protectedProcedure
      .input(z.object({
        equipmentId: z.number(),
        reservationDate: z.date(),
        startTime: z.string().regex(/^\d{2}:\d{2}$/),
        endTime: z.string().regex(/^\d{2}:\d{2}$/),
        durationMinutes: z.number(),
        reservationType: z.enum(["hourly", "half_day"]),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.userType === "school") {
          throw new Error("Schools must use annual reservations");
        }

        const db = await getDb();
        if (!db) throw new Error("Database not available");

        // Get pricing
        const userType = ctx.user.userType === "individual" ? "individual" : "company";
        const priceInfo = await getPricingByEquipmentAndUserType(input.equipmentId, userType);

        let price = 0;
        if (priceInfo) {
          if (input.reservationType === "hourly" && priceInfo.pricePerHour) {
            price = Number(priceInfo.pricePerHour);
          } else if (input.reservationType === "half_day" && priceInfo.pricePerHalfDay) {
            price = Number(priceInfo.pricePerHalfDay);
          }
        }

        const result = await db.insert(punctualReservations).values({
          userId: ctx.user.id,
          equipmentId: input.equipmentId,
          reservationDate: input.reservationDate,
          startTime: input.startTime,
          endTime: input.endTime,
          durationMinutes: input.durationMinutes,
          reservationType: input.reservationType,
          userType: userType as any,
          status: "pending",
          price: String(price),
          paymentStatus: "unpaid",
        });

        return result;
      }),

    cancel: protectedProcedure
      .input(z.object({
        reservationId: z.number(),
        reason: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        // Update reservation status
        await db.update(punctualReservations)
          .set({ status: "cancelled" })
          .where(eq(punctualReservations.id, input.reservationId));

        // Record cancellation
        await db.insert(punctualReservations).values({
          userId: ctx.user.id,
          equipmentId: 0, // Will be updated
          reservationDate: new Date(),
          startTime: "00:00",
          endTime: "00:00",
          durationMinutes: 0,
          reservationType: "hourly",
          userType: "individual",
          status: "cancelled",
          price: "0",
          paymentStatus: "unpaid",
        });

        return { success: true };
      }),
  }),

  // Pricing management
  pricing: router({
    getByEquipmentAndUserType: publicProcedure
      .input(z.object({
        equipmentId: z.number(),
        userType: z.string(),
      }))
      .query(async ({ input }) => {
        return await getPricingByEquipmentAndUserType(input.equipmentId, input.userType);
      }),

    create: protectedProcedure
      .input(z.object({
        equipmentId: z.number(),
        userType: z.enum(["school", "individual", "company"]),
        pricePerHour: z.number().optional(),
        pricePerHalfDay: z.number().optional(),
        annualPrice: z.number().optional(),
        discount: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin" && ctx.user.role !== "municipality") {
          throw new Error("Unauthorized");
        }

        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(pricing).values({
          equipmentId: input.equipmentId,
          userType: input.userType,
          pricePerHour: input.pricePerHour ? String(input.pricePerHour) : undefined,
          pricePerHalfDay: input.pricePerHalfDay ? String(input.pricePerHalfDay) : undefined,
          annualPrice: input.annualPrice ? String(input.annualPrice) : undefined,
          discount: input.discount ? String(input.discount) : undefined,
        });

        return result;
      }),
  }),

  // Environmental metrics
  environmentalMetrics: router({
    getByEquipmentAndDateRange: publicProcedure
      .input(z.object({
        equipmentId: z.number(),
        startDate: z.date(),
        endDate: z.date(),
      }))
      .query(async ({ input }) => {
        return await getEnvironmentalMetricsByEquipmentAndDateRange(
          input.equipmentId,
          input.startDate,
          input.endDate
        );
      }),

    create: protectedProcedure
      .input(z.object({
        equipmentId: z.number(),
        metricDate: z.date(),
        occupancyRate: z.number().optional(),
        electricityConsumption: z.number().optional(),
        waterConsumption: z.number().optional(),
        co2Emissions: z.number().optional(),
        unusedSlots: z.number().optional(),
        schoolReservations: z.number().optional(),
        punctualReservations: z.number().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin" && ctx.user.role !== "municipality") {
          throw new Error("Unauthorized");
        }

        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(environmentalMetrics).values({
          equipmentId: input.equipmentId,
          metricDate: input.metricDate,
          occupancyRate: input.occupancyRate ? String(input.occupancyRate) : undefined,
          electricityConsumption: input.electricityConsumption ? String(input.electricityConsumption) : undefined,
          waterConsumption: input.waterConsumption ? String(input.waterConsumption) : undefined,
          co2Emissions: input.co2Emissions ? String(input.co2Emissions) : undefined,
          unusedSlots: input.unusedSlots,
          schoolReservations: input.schoolReservations,
          punctualReservations: input.punctualReservations,
          notes: input.notes,
        });

        return result;
      }),
  }),

  // Notifications
  notification: router({
    list: protectedProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ input, ctx }) => {
        return await getNotificationsByUser(ctx.user.id, input.limit || 10);
      }),

    unread: protectedProcedure.query(async ({ ctx }) => {
      return await getUnreadNotifications(ctx.user.id);
    }),

    markAsRead: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.update(notifications)
          .set({ isRead: true, readAt: new Date() })
          .where(eq(notifications.id, input.notificationId));

        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
