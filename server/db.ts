import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  appointments,
  consultations,
  InsertUser,
  patients,
  prescriptions,
  users,
  vitalSigns,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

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

// ─── Users ────────────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  type TextField = (typeof textFields)[number];
  const assignNullable = (field: TextField) => {
    const value = user[field];
    if (value === undefined) return;
    const normalized = value ?? null;
    values[field] = normalized;
    updateSet[field] = normalized;
  };
  textFields.forEach(assignNullable);
  if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
  if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
  else if (user.openId === ENV.ownerOpenId) { values.role = "admin"; updateSet.role = "admin"; }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserClinicalRole(userId: number, clinicalRole: "Médico Familiar" | "Enfermera") {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ clinicalRole }).where(eq(users.id, userId));
}

// ─── Patients ─────────────────────────────────────────────────────────────────
export async function generateExpedientNumber(): Promise<string> {
  const db = await getDb();
  if (!db) return `EXP-${Date.now()}`;
  const result = await db.select({ count: sql<number>`COUNT(*)` }).from(patients);
  const count = Number(result[0]?.count ?? 0) + 1;
  return `EXP-${String(count).padStart(6, "0")}`;
}

export async function createPatient(data: Omit<typeof patients.$inferInsert, "expedientNumber" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const expedientNumber = await generateExpedientNumber();
  await db.insert(patients).values({ ...data, expedientNumber });
  const result = await db.select().from(patients).where(eq(patients.expedientNumber, expedientNumber)).limit(1);
  return result[0];
}

export async function getPatients(search?: string) {
  const db = await getDb();
  if (!db) return [];
  if (search) {
    return db.select().from(patients).where(
      or(
        like(patients.fullName, `%${search}%`),
        like(patients.curp, `%${search}%`),
        like(patients.expedientNumber, `%${search}%`)
      )
    ).orderBy(desc(patients.createdAt));
  }
  return db.select().from(patients).orderBy(desc(patients.createdAt));
}

export async function getPatientById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(patients).where(eq(patients.id, id)).limit(1);
  return result[0];
}

export async function updatePatient(id: number, data: Partial<typeof patients.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(patients).set(data).where(eq(patients.id, id));
  return getPatientById(id);
}

export async function updatePatientStatus(id: number, status: "activo" | "en tratamiento" | "alta") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(patients).set({ status }).where(eq(patients.id, id));
}

// ─── Consultations ────────────────────────────────────────────────────────────
export async function createConsultation(data: typeof consultations.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(consultations).values(data);
  const result = await db.select().from(consultations)
    .where(and(eq(consultations.patientId, data.patientId), eq(consultations.doctorId, data.doctorId)))
    .orderBy(desc(consultations.createdAt)).limit(1);
  return result[0];
}

export async function getConsultationsByPatient(patientId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(consultations).where(eq(consultations.patientId, patientId)).orderBy(desc(consultations.consultationDate));
}

export async function getConsultationById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(consultations).where(eq(consultations.id, id)).limit(1);
  return result[0];
}

export async function updateConsultation(id: number, data: Partial<typeof consultations.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(consultations).set(data).where(eq(consultations.id, id));
  return getConsultationById(id);
}

// ─── Vital Signs ──────────────────────────────────────────────────────────────
export async function createVitalSigns(data: typeof vitalSigns.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(vitalSigns).values(data);
  const result = await db.select().from(vitalSigns)
    .where(eq(vitalSigns.consultationId, data.consultationId))
    .orderBy(desc(vitalSigns.recordedAt)).limit(1);
  return result[0];
}

export async function getVitalSignsByConsultation(consultationId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(vitalSigns).where(eq(vitalSigns.consultationId, consultationId)).orderBy(desc(vitalSigns.recordedAt));
}

export async function getVitalSignsByPatient(patientId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(vitalSigns).where(eq(vitalSigns.patientId, patientId)).orderBy(desc(vitalSigns.recordedAt));
}

// ─── Prescriptions ────────────────────────────────────────────────────────────
export async function createPrescription(data: typeof prescriptions.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(prescriptions).values(data);
  const result = await db.select().from(prescriptions)
    .where(eq(prescriptions.patientId, data.patientId))
    .orderBy(desc(prescriptions.createdAt)).limit(1);
  return result[0];
}

export async function getPrescriptionsByPatient(patientId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(prescriptions).where(eq(prescriptions.patientId, patientId)).orderBy(desc(prescriptions.createdAt));
}

export async function getActivePrescriptions() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(prescriptions).where(eq(prescriptions.isActive, 1)).orderBy(desc(prescriptions.createdAt));
}

export async function updatePrescription(id: number, data: Partial<typeof prescriptions.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(prescriptions).set(data).where(eq(prescriptions.id, id));
}

export async function deactivatePrescription(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(prescriptions).set({ isActive: 0 }).where(eq(prescriptions.id, id));
}

// ─── Appointments ─────────────────────────────────────────────────────────────
export async function createAppointment(data: typeof appointments.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(appointments).values(data);
  const result = await db.select().from(appointments)
    .where(eq(appointments.patientId, data.patientId))
    .orderBy(desc(appointments.createdAt)).limit(1);
  return result[0];
}

export async function getAppointmentsByPatient(patientId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(appointments).where(eq(appointments.patientId, patientId)).orderBy(desc(appointments.scheduledAt));
}

export async function getAllAppointments() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(appointments).orderBy(desc(appointments.scheduledAt));
}

export async function getTodayAppointments() {
  const db = await getDb();
  if (!db) return [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return db.select().from(appointments)
    .where(and(
      sql`${appointments.scheduledAt} >= ${today}`,
      sql`${appointments.scheduledAt} < ${tomorrow}`
    ))
    .orderBy(appointments.scheduledAt);
}

export async function updateAppointmentStatus(id: number, status: "programada" | "completada" | "cancelada") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(appointments).set({ status }).where(eq(appointments.id, id));
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return { totalPatients: 0, todayConsultations: 0, activePrescriptions: 0, pendingFollowups: 0 };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [totalPatientsResult, todayConsultationsResult, activePrescriptionsResult, pendingFollowupsResult] = await Promise.all([
    db.select({ count: sql<number>`COUNT(*)` }).from(patients),
    db.select({ count: sql<number>`COUNT(*)` }).from(consultations).where(
      and(sql`${consultations.consultationDate} >= ${today}`, sql`${consultations.consultationDate} < ${tomorrow}`)
    ),
    db.select({ count: sql<number>`COUNT(*)` }).from(prescriptions).where(eq(prescriptions.isActive, 1)),
    db.select({ count: sql<number>`COUNT(*)` }).from(appointments).where(eq(appointments.status, "programada")),
  ]);

  return {
    totalPatients: Number(totalPatientsResult[0]?.count ?? 0),
    todayConsultations: Number(todayConsultationsResult[0]?.count ?? 0),
    activePrescriptions: Number(activePrescriptionsResult[0]?.count ?? 0),
    pendingFollowups: Number(pendingFollowupsResult[0]?.count ?? 0),
  };
}
