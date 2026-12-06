import { describe, expect, it } from "vitest";
import {
  availableStarts,
  bogotaToday,
  canCancel,
  checkSlot,
  generateUniqueCode,
  isSelectableDate,
  normalizeCode,
  refreshGuard,
  registerFailedLookup,
  validateEmail,
  validatePhone,
  type Reservation,
} from "./booking";

// Lunes 9 de noviembre de 2026, 6:00 a. m. en Bogotá (11:00 UTC).
const NOW = new Date("2026-11-09T11:00:00Z");
const TUESDAY = "2026-11-10";

function res(partial: Partial<Reservation>): Reservation {
  return {
    id: "x",
    code: "PAS-AAAAAAAA",
    name: "Cliente Demo",
    phone: "3000000000",
    email: "demo@ejemplo.com",
    serviceId: "raices",
    stylistId: "estilista-1",
    date: TUESDAY,
    startHour: 9,
    endHour: 11,
    status: "confirmada",
    createdAt: NOW.toISOString(),
    cancelledAt: null,
    ...partial,
  };
}

const q = (serviceId: string, stylistId = "estilista-1", reservations: Reservation[] = [], date = TUESDAY, now = NOW) =>
  availableStarts({ date, serviceId, stylistId, reservations, now });

describe("jornada y duración", () => {
  it("corte de 1 hora puede iniciar en las 8 horas exactas de la jornada", () => {
    expect(q("corte")).toEqual([8, 9, 10, 11, 14, 15, 16, 17]);
  });
  it("tinte de 3 horas solo a las 8, 9, 14 o 15", () => {
    expect(q("tinte")).toEqual([8, 9, 14, 15]);
  });
  it("mechas de 4 horas solo a las 8 o 14 (no cruza el almuerzo)", () => {
    expect(q("mechas")).toEqual([8, 14]);
  });
});

describe("solapamientos (HU-04)", () => {
  const booked = [res({})]; // Estilista 1, 9:00–11:00
  it("permite corte 8–9 y 11–12 junto a una cita 9–11", () => {
    expect(q("corte", "estilista-1", booked)).toEqual([8, 11, 14, 15, 16, 17]);
  });
  it("no ofrece 2 horas que toquen 9–11 en la mañana", () => {
    expect(q("raices", "estilista-1", booked)).toEqual([14, 15, 16]);
  });
  it("otro estilista no se ve afectado", () => {
    expect(q("raices", "estilista-2", booked)).toEqual([8, 9, 10, 14, 15, 16]);
  });
  it("una cita cancelada libera el intervalo", () => {
    expect(q("raices", "estilista-1", [res({ status: "cancelada" })])).toEqual([8, 9, 10, 14, 15, 16]);
  });
});

describe("fechas y anticipación", () => {
  it("domingo y fechas pasadas no son seleccionables; sábado sí", () => {
    expect(isSelectableDate("2026-11-08", NOW)).toBe(false); // domingo
    expect(isSelectableDate("2026-11-07", NOW)).toBe(false); // pasado
    expect(isSelectableDate("2026-11-14", NOW)).toBe(true); // sábado
  });
  it("calcula la fecha de Colombia sin desfase UTC", () => {
    // 2026-11-10 03:00 UTC = 2026-11-09 22:00 en Bogotá
    expect(bogotaToday(new Date("2026-11-10T03:00:00Z"))).toBe("2026-11-09");
  });
  it("exactamente 2 horas de anticipación se permite; menos no", () => {
    const at8 = new Date("2026-11-10T11:00:00Z"); // 6:00 a. m. del martes
    expect(checkSlot({ date: TUESDAY, startHour: 8, serviceId: "corte", stylistId: "estilista-1", reservations: [], now: at8 })).toBeNull();
    const late = new Date("2026-11-10T11:01:00Z");
    expect(checkSlot({ date: TUESDAY, startHour: 8, serviceId: "corte", stylistId: "estilista-1", reservations: [], now: late })).toBe("anticipacion");
  });
});

describe("cancelación (HU-09)", () => {
  const r = res({ startHour: 9, endHour: 11 });
  it("exactamente 2 horas antes sí se puede cancelar", () => {
    expect(canCancel(r, new Date("2026-11-10T12:00:00Z"))).toBe(true); // 7:00 a. m.
  });
  it("con menos de 2 horas no se puede cancelar", () => {
    expect(canCancel(r, new Date("2026-11-10T12:00:01Z"))).toBe(false);
  });
  it("una cita cancelada no se cancela de nuevo", () => {
    expect(canCancel({ ...r, status: "cancelada" }, NOW)).toBe(false);
  });
});

describe("validaciones de datos", () => {
  it("teléfono: + opcional y 7 a 15 dígitos", () => {
    expect(validatePhone("3001234567")).toBeNull();
    expect(validatePhone("+573001234567")).toBeNull();
    expect(validatePhone("123456")).not.toBeNull();
    expect(validatePhone("1234567890123456")).not.toBeNull();
    expect(validatePhone("300-123-4567")).not.toBeNull();
    expect(validatePhone("")).not.toBeNull();
  });
  it("correo con sintaxis válida", () => {
    expect(validateEmail("ana@correo.co")).toBeNull();
    expect(validateEmail("ana@correo")).not.toBeNull();
    expect(validateEmail("ana correo.co")).not.toBeNull();
  });
});

describe("códigos e intentos", () => {
  it("genera código PAS- + 8 caracteres que no repite uno existente", () => {
    let calls = 0;
    const fixed = (n: number) => new Uint8Array(n).fill(calls++ === 0 ? 0 : 1);
    const code = generateUniqueCode(new Set(["PAS-AAAAAAAA"]), fixed);
    expect(code).toBe("PAS-BBBBBBBB");
    expect(code).toMatch(/^PAS-[A-Z0-9]{8}$/);
  });
  it("normaliza el código escrito por el usuario", () => {
    expect(normalizeCode("  pas-abcd2345 ")).toBe("PAS-ABCD2345");
    expect(normalizeCode("abcd2345")).toBe("PAS-ABCD2345");
  });
  it("el quinto fallo bloquea 30 minutos y luego se reinicia", () => {
    let g = { fails: 0, lockedUntil: null as number | null };
    for (let i = 0; i < 4; i++) g = registerFailedLookup(g, 0);
    expect(g.lockedUntil).toBeNull();
    g = registerFailedLookup(g, 0);
    expect(g.lockedUntil).toBe(30 * 60 * 1000);
    expect(refreshGuard(g, 30 * 60 * 1000 - 1)).toBe(g);
    expect(refreshGuard(g, 30 * 60 * 1000)).toEqual({ fails: 0, lockedUntil: null });
  });
});
