import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  date,
  decimal,
} from "drizzle-orm/mysql-core";

// ─── Users ───────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  // Rol clínico del usuario dentro del sistema
  clinicalRole: mysqlEnum("clinicalRole", ["Médico Familiar", "Enfermera"]).default("Médico Familiar"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Patients ─────────────────────────────────────────────────────────────────
export const patients = mysqlTable("patients", {
  id: int("id").autoincrement().primaryKey(),
  expedientNumber: varchar("expedientNumber", { length: 20 }).notNull().unique(),
  fullName: varchar("fullName", { length: 255 }).notNull(),
  age: int("age").notNull(),
  sex: mysqlEnum("sex", ["Masculino", "Femenino", "Otro"]).notNull(),
  curp: varchar("curp", { length: 18 }).notNull().unique(),
  address: text("address").notNull(),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  // Contacto de emergencia
  emergencyContactName: varchar("emergencyContactName", { length: 255 }).notNull(),
  emergencyContactPhone: varchar("emergencyContactPhone", { length: 20 }).notNull(),
  emergencyContactRelation: varchar("emergencyContactRelation", { length: 100 }).notNull(),
  // Antecedentes médicos
  medicalBackground: text("medicalBackground").notNull(),
  allergies: text("allergies"),
  chronicDiseases: text("chronicDiseases"),
  // Estado del paciente en seguimiento
  status: mysqlEnum("status", ["activo", "en tratamiento", "alta"]).default("activo").notNull(),
  // Quién registró al paciente
  registeredById: int("registeredById").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Patient = typeof patients.$inferSelect;
export type InsertPatient = typeof patients.$inferInsert;

// ─── Consultations ────────────────────────────────────────────────────────────
export const consultations = mysqlTable("consultations", {
  id: int("id").autoincrement().primaryKey(),
  patientId: int("patientId").notNull(),
  doctorId: int("doctorId").notNull(),
  consultationDate: timestamp("consultationDate").defaultNow().notNull(),
  // Diagnóstico CIE-10
  cie10Code: varchar("cie10Code", { length: 10 }),
  cie10Description: varchar("cie10Description", { length: 255 }),
  // Motivo de consulta y notas
  reason: text("reason").notNull(),
  clinicalNotes: text("clinicalNotes"),
  treatment: text("treatment"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Consultation = typeof consultations.$inferSelect;
export type InsertConsultation = typeof consultations.$inferInsert;

// ─── Vital Signs ──────────────────────────────────────────────────────────────
export const vitalSigns = mysqlTable("vital_signs", {
  id: int("id").autoincrement().primaryKey(),
  consultationId: int("consultationId").notNull(),
  patientId: int("patientId").notNull(),
  // Signos vitales
  bloodPressureSystolic: int("bloodPressureSystolic"),   // mmHg
  bloodPressureDiastolic: int("bloodPressureDiastolic"), // mmHg
  heartRate: int("heartRate"),                           // lpm
  respiratoryRate: int("respiratoryRate"),               // rpm
  temperature: decimal("temperature", { precision: 4, scale: 1 }), // °C
  oxygenSaturation: int("oxygenSaturation"),             // %
  weight: decimal("weight", { precision: 5, scale: 2 }), // kg
  height: decimal("height", { precision: 5, scale: 2 }), // cm
  glucose: int("glucose"),                               // mg/dL
  recordedAt: timestamp("recordedAt").defaultNow().notNull(),
  recordedById: int("recordedById").notNull(),
});

export type VitalSign = typeof vitalSigns.$inferSelect;
export type InsertVitalSign = typeof vitalSigns.$inferInsert;

// ─── Prescriptions ────────────────────────────────────────────────────────────
export const prescriptions = mysqlTable("prescriptions", {
  id: int("id").autoincrement().primaryKey(),
  patientId: int("patientId").notNull(),
  consultationId: int("consultationId"),
  prescribedById: int("prescribedById").notNull(),
  medication: varchar("medication", { length: 255 }).notNull(),
  dose: varchar("dose", { length: 100 }).notNull(),
  frequency: varchar("frequency", { length: 100 }).notNull(),
  duration: varchar("duration", { length: 100 }).notNull(),
  observations: text("observations"),
  isActive: int("isActive").default(1).notNull(), // 1 = activa, 0 = inactiva
  startDate: timestamp("startDate").defaultNow().notNull(),
  endDate: timestamp("endDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Prescription = typeof prescriptions.$inferSelect;
export type InsertPrescription = typeof prescriptions.$inferInsert;

// ─── Appointments ─────────────────────────────────────────────────────────────
export const appointments = mysqlTable("appointments", {
  id: int("id").autoincrement().primaryKey(),
  patientId: int("patientId").notNull(),
  doctorId: int("doctorId").notNull(),
  scheduledAt: timestamp("scheduledAt").notNull(),
  reason: varchar("reason", { length: 500 }).notNull(),
  notes: text("notes"),
  status: mysqlEnum("status", ["programada", "completada", "cancelada"]).default("programada").notNull(),
  reminderSent: int("reminderSent").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = typeof appointments.$inferInsert;
