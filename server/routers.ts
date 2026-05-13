import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  createAppointment,
  createConsultation,
  createPatient,
  createPrescription,
  createVitalSigns,
  deactivatePrescription,
  getAllAppointments,
  getAppointmentsByPatient,
  getConsultationById,
  getConsultationsByPatient,
  getDashboardStats,
  getPatientById,
  getPatients,
  getPrescriptionsByPatient,
  getTodayAppointments,
  getVitalSignsByConsultation,
  getVitalSignsByPatient,
  updateAppointmentStatus,
  updateConsultation,
  updatePatient,
  updatePatientStatus,
  updatePrescription,
  updateUserClinicalRole,
} from "./db";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    updateClinicalRole: protectedProcedure
      .input(z.object({ clinicalRole: z.enum(["Médico Familiar", "Enfermera"]) }))
      .mutation(async ({ ctx, input }) => {
        await updateUserClinicalRole(ctx.user.id, input.clinicalRole);
        return { success: true };
      }),
  }),

  // ─── Dashboard ──────────────────────────────────────────────────────────────
  dashboard: router({
    stats: protectedProcedure.query(async () => {
      return getDashboardStats();
    }),
    todayAppointments: protectedProcedure.query(async () => {
      return getTodayAppointments();
    }),
  }),

  // ─── Patients ───────────────────────────────────────────────────────────────
  patients: router({
    list: protectedProcedure
      .input(z.object({ search: z.string().optional() }).optional())
      .query(async ({ input }) => {
        return getPatients(input?.search);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getPatientById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        fullName: z.string().min(1),
        age: z.number().int().min(0).max(150),
        sex: z.enum(["Masculino", "Femenino", "Otro"]),
        curp: z.string().min(18).max(18),
        address: z.string().min(1),
        phone: z.string().optional(),
        email: z.string().email().optional().or(z.literal("")),
        emergencyContactName: z.string().min(1),
        emergencyContactPhone: z.string().min(1),
        emergencyContactRelation: z.string().min(1),
        medicalBackground: z.string().min(1),
        allergies: z.string().optional(),
        chronicDiseases: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return createPatient({
          ...input,
          email: input.email || null,
          registeredById: ctx.user.id,
          status: "activo",
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        fullName: z.string().min(1).optional(),
        age: z.number().int().min(0).max(150).optional(),
        sex: z.enum(["Masculino", "Femenino", "Otro"]).optional(),
        curp: z.string().min(18).max(18).optional(),
        address: z.string().min(1).optional(),
        phone: z.string().optional(),
        email: z.string().email().optional().or(z.literal("")),
        emergencyContactName: z.string().min(1).optional(),
        emergencyContactPhone: z.string().min(1).optional(),
        emergencyContactRelation: z.string().min(1).optional(),
        medicalBackground: z.string().min(1).optional(),
        allergies: z.string().optional(),
        chronicDiseases: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return updatePatient(id, data);
      }),

    updateStatus: protectedProcedure
      .input(z.object({ id: z.number(), status: z.enum(["activo", "en tratamiento", "alta"]) }))
      .mutation(async ({ input }) => {
        await updatePatientStatus(input.id, input.status);
        return { success: true };
      }),
  }),

  // ─── Consultations ───────────────────────────────────────────────────────────
  consultations: router({
    listByPatient: protectedProcedure
      .input(z.object({ patientId: z.number() }))
      .query(async ({ input }) => {
        return getConsultationsByPatient(input.patientId);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getConsultationById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        patientId: z.number(),
        cie10Code: z.string().optional(),
        cie10Description: z.string().optional(),
        reason: z.string().min(1),
        clinicalNotes: z.string().optional(),
        treatment: z.string().optional(),
        consultationDate: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return createConsultation({
          ...input,
          doctorId: ctx.user.id,
          consultationDate: input.consultationDate ? new Date(input.consultationDate) : new Date(),
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        cie10Code: z.string().optional(),
        cie10Description: z.string().optional(),
        reason: z.string().optional(),
        clinicalNotes: z.string().optional(),
        treatment: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return updateConsultation(id, data);
      }),
  }),

  // ─── Vital Signs ─────────────────────────────────────────────────────────────
  vitalSigns: router({
    listByConsultation: protectedProcedure
      .input(z.object({ consultationId: z.number() }))
      .query(async ({ input }) => {
        return getVitalSignsByConsultation(input.consultationId);
      }),

    listByPatient: protectedProcedure
      .input(z.object({ patientId: z.number() }))
      .query(async ({ input }) => {
        return getVitalSignsByPatient(input.patientId);
      }),

    create: protectedProcedure
      .input(z.object({
        consultationId: z.number(),
        patientId: z.number(),
        bloodPressureSystolic: z.number().int().optional(),
        bloodPressureDiastolic: z.number().int().optional(),
        heartRate: z.number().int().optional(),
        respiratoryRate: z.number().int().optional(),
        temperature: z.string().optional(),
        oxygenSaturation: z.number().int().optional(),
        weight: z.string().optional(),
        height: z.string().optional(),
        glucose: z.number().int().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return createVitalSigns({
          ...input,
          recordedById: ctx.user.id,
        });
      }),
  }),

  // ─── Prescriptions ───────────────────────────────────────────────────────────
  prescriptions: router({
    listByPatient: protectedProcedure
      .input(z.object({ patientId: z.number() }))
      .query(async ({ input }) => {
        return getPrescriptionsByPatient(input.patientId);
      }),

    create: protectedProcedure
      .input(z.object({
        patientId: z.number(),
        consultationId: z.number().optional(),
        medication: z.string().min(1),
        dose: z.string().min(1),
        frequency: z.string().min(1),
        duration: z.string().min(1),
        observations: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return createPrescription({
          ...input,
          prescribedById: ctx.user.id,
          isActive: 1,
          endDate: input.endDate ? new Date(input.endDate) : undefined,
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        medication: z.string().optional(),
        dose: z.string().optional(),
        frequency: z.string().optional(),
        duration: z.string().optional(),
        observations: z.string().optional(),
        isActive: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updatePrescription(id, data);
        return { success: true };
      }),

    deactivate: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deactivatePrescription(input.id);
        return { success: true };
      }),
  }),

  // ─── Appointments ─────────────────────────────────────────────────────────────
  appointments: router({
    listAll: protectedProcedure.query(async () => {
      return getAllAppointments();
    }),

    listByPatient: protectedProcedure
      .input(z.object({ patientId: z.number() }))
      .query(async ({ input }) => {
        return getAppointmentsByPatient(input.patientId);
      }),

    create: protectedProcedure
      .input(z.object({
        patientId: z.number(),
        scheduledAt: z.string(),
        reason: z.string().min(1),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return createAppointment({
          ...input,
          doctorId: ctx.user.id,
          scheduledAt: new Date(input.scheduledAt),
          status: "programada",
        });
      }),

    updateStatus: protectedProcedure
      .input(z.object({ id: z.number(), status: z.enum(["programada", "completada", "cancelada"]) }))
      .mutation(async ({ input }) => {
        await updateAppointmentStatus(input.id, input.status);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
