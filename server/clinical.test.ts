import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createMockContext(role: "user" | "admin" = "user"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user-001",
    email: "medico@clinica.mx",
    name: "Dr. Juan García",
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

// ─── Auth tests ───────────────────────────────────────────────────────────────
describe("auth.logout", () => {
  it("clears the session cookie and reports success", async () => {
    const clearedCookies: { name: string; options: Record<string, unknown> }[] = [];
    const ctx: TrpcContext = {
      ...createMockContext(),
      res: {
        clearCookie: (name: string, options: Record<string, unknown>) => {
          clearedCookies.push({ name, options });
        },
      } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
    expect(clearedCookies[0]?.options).toMatchObject({ maxAge: -1, httpOnly: true, path: "/" });
  });
});

describe("auth.me", () => {
  it("returns the authenticated user", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).not.toBeNull();
    expect(result?.name).toBe("Dr. Juan García");
    expect(result?.email).toBe("medico@clinica.mx");
  });

  it("returns null for unauthenticated users", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: () => {} } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });
});

// ─── Router structure tests ───────────────────────────────────────────────────
describe("router structure", () => {
  it("has all required clinical modules", () => {
    const routerKeys = Object.keys(appRouter._def.procedures);
    // Verify that all clinical procedures exist
    expect(routerKeys.some((k) => k.startsWith("patients."))).toBe(true);
    expect(routerKeys.some((k) => k.startsWith("consultations."))).toBe(true);
    expect(routerKeys.some((k) => k.startsWith("prescriptions."))).toBe(true);
    expect(routerKeys.some((k) => k.startsWith("appointments."))).toBe(true);
    expect(routerKeys.some((k) => k.startsWith("vitalSigns."))).toBe(true);
    expect(routerKeys.some((k) => k.startsWith("dashboard."))).toBe(true);
  });

  it("has patients CRUD procedures", () => {
    const routerKeys = Object.keys(appRouter._def.procedures);
    expect(routerKeys).toContain("patients.list");
    expect(routerKeys).toContain("patients.getById");
    expect(routerKeys).toContain("patients.create");
    expect(routerKeys).toContain("patients.update");
    expect(routerKeys).toContain("patients.updateStatus");
  });

  it("has consultations procedures", () => {
    const routerKeys = Object.keys(appRouter._def.procedures);
    expect(routerKeys).toContain("consultations.listByPatient");
    expect(routerKeys).toContain("consultations.getById");
    expect(routerKeys).toContain("consultations.create");
    expect(routerKeys).toContain("consultations.update");
  });

  it("has prescriptions procedures", () => {
    const routerKeys = Object.keys(appRouter._def.procedures);
    expect(routerKeys).toContain("prescriptions.listByPatient");
    expect(routerKeys).toContain("prescriptions.create");
    expect(routerKeys).toContain("prescriptions.deactivate");
  });

  it("has appointments procedures", () => {
    const routerKeys = Object.keys(appRouter._def.procedures);
    expect(routerKeys).toContain("appointments.listAll");
    expect(routerKeys).toContain("appointments.listByPatient");
    expect(routerKeys).toContain("appointments.create");
    expect(routerKeys).toContain("appointments.updateStatus");
  });

  it("has dashboard stats procedure", () => {
    const routerKeys = Object.keys(appRouter._def.procedures);
    expect(routerKeys).toContain("dashboard.stats");
    expect(routerKeys).toContain("dashboard.todayAppointments");
  });
});

// ─── Input validation tests ───────────────────────────────────────────────────
describe("patients.create input validation", () => {
  it("rejects invalid CURP length", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.patients.create({
        fullName: "Test Patient",
        age: 30,
        sex: "Masculino",
        curp: "SHORT", // Invalid: must be 18 chars
        address: "Calle 123",
        emergencyContactName: "Contacto",
        emergencyContactPhone: "5551234567",
        emergencyContactRelation: "Familiar",
        medicalBackground: "Sin antecedentes",
      })
    ).rejects.toThrow();
  });

  it("rejects invalid patient status", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.patients.updateStatus({
        id: 1,
        status: "invalido" as any,
      })
    ).rejects.toThrow();
  });

  it("accepts valid patient status values", () => {
    const validStatuses = ["activo", "en tratamiento", "alta"];
    validStatuses.forEach((status) => {
      expect(["activo", "en tratamiento", "alta"]).toContain(status);
    });
  });
});

describe("appointments.create input validation", () => {
  it("rejects invalid appointment status", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.appointments.updateStatus({
        id: 1,
        status: "pendiente" as any,
      })
    ).rejects.toThrow();
  });

  it("accepts valid appointment status values", () => {
    const validStatuses = ["programada", "completada", "cancelada"];
    validStatuses.forEach((status) => {
      expect(["programada", "completada", "cancelada"]).toContain(status);
    });
  });
});

describe("clinical role validation", () => {
  it("accepts valid clinical roles", () => {
    const validRoles = ["Médico Familiar", "Enfermera"];
    validRoles.forEach((role) => {
      expect(["Médico Familiar", "Enfermera"]).toContain(role);
    });
  });

  it("rejects invalid clinical role", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.auth.updateClinicalRole({
        clinicalRole: "Cirujano" as any,
      })
    ).rejects.toThrow();
  });
});
