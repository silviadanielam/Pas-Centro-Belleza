/**
 * Reglas de negocio puras de Pas Centro de Belleza (sin acceso a almacenamiento).
 * Referencias: HU-01 … HU-09.
 */

export const TIME_ZONE = "America/Bogota";
// Colombia no aplica horario de verano: America/Bogota es siempre UTC-05:00.
const BOGOTA_OFFSET = "-05:00";

export const HOUR_MS = 60 * 60 * 1000;
/** HU-03-CA-08 / HU-09-CA-04: anticipación mínima de 2 horas (exactamente 2 h sí se permite). */
export const MIN_LEAD_MS = 2 * HOUR_MS;
/** HU-08-CA-02: máximo de intentos fallidos consecutivos. */
export const MAX_FAILED_LOOKUPS = 5;
/** HU-08-CA-03: duración del bloqueo temporal. */
export const LOOKUP_LOCK_MS = 30 * 60 * 1000;

export type ServiceId = "corte" | "raices" | "tinte" | "mechas";

export interface Service {
  id: ServiceId;
  name: string;
  /** Duración fija en minutos (HU-01-CA-02). */
  duration: number;
  description: string;
}

/** HU-01-CA-01 / HU-01-CA-05: únicamente los cuatro servicios reservables. */
export const SERVICES: readonly Service[] = [
  {
    id: "corte",
    name: "Corte de cabello",
    duration: 60,
    description: "Corte a la medida de tu estilo y de la forma de tu rostro.",
  },
  {
    id: "raices",
    name: "Retoque de raíces",
    duration: 120,
    description: "Color aplicado en la raíz para unificar el crecimiento con tu tono actual.",
  },
  {
    id: "tinte",
    name: "Tinte completo (un solo tono)",
    duration: 180,
    description: "Coloración uniforme de todo el cabello en un único tono.",
  },
  {
    id: "mechas",
    name: "Mechas, reflejos o balayage",
    duration: 240,
    description: "Técnicas de iluminación que aportan luz, dimensión y movimiento.",
  },
];

export interface Stylist {
  id: string;
  name: string;
}

/** HU-02-CA-01: cinco estilistas con nombres provisionales. */
export const STYLISTS: readonly Stylist[] = [1, 2, 3, 4, 5].map((n) => ({
  id: `estilista-${n}`,
  name: `Estilista ${n}`,
}));

/** HU-03-CA-03 / HU-03-CA-04: franjas de atención (el descanso 12–14 queda fuera). */
export const WORK_BLOCKS: readonly { start: number; end: number }[] = [
  { start: 8, end: 12 },
  { start: 14, end: 18 },
];

/** HU-03-CA-06: inicios candidatos en horas exactas. */
export const CANDIDATE_STARTS: readonly number[] = [8, 9, 10, 11, 14, 15, 16, 17];

export type ReservationStatus = "confirmada" | "cancelada";

export interface Reservation {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  serviceId: ServiceId;
  stylistId: string;
  /** Fecha local de Colombia, formato YYYY-MM-DD. */
  date: string;
  startHour: number;
  endHour: number;
  status: ReservationStatus;
  createdAt: string;
  cancelledAt: string | null;
}

export function getService(id: string | null | undefined): Service | undefined {
  return SERVICES.find((s) => s.id === id);
}

export function getStylist(id: string | null | undefined): Stylist | undefined {
  return STYLISTS.find((s) => s.id === id);
}

export function serviceHours(service: Service): number {
  return service.duration / 60;
}

/* ------------------------------------------------------------------ */
/* Fechas en zona horaria de Colombia                                   */
/* ------------------------------------------------------------------ */

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

const pad = (n: number) => String(n).padStart(2, "0");

export function isValidDateString(date: string): boolean {
  const m = DATE_RE.exec(date);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

/** Fecha de hoy en Colombia (YYYY-MM-DD) para el instante dado. */
export function bogotaToday(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Instante (ms) correspondiente a una fecha y hora local de Colombia. */
export function bogotaInstant(date: string, hour: number): number {
  return Date.parse(`${date}T${pad(hour)}:00:00${BOGOTA_OFFSET}`);
}

/** Separa una fecha YYYY-MM-DD en [año, mes (1-12), día]. */
export function parseDateParts(date: string): [number, number, number] {
  const [y = 1970, m = 1, d = 1] = date.split("-").map(Number);
  return [y, m, d];
}

function toUtcDate(date: string): Date {
  const [y, m, d] = parseDateParts(date);
  return new Date(Date.UTC(y, m - 1, d));
}

/** 0 = domingo … 6 = sábado, calculado sobre la fecha calendario (sin desfase UTC). */
export function dayOfWeek(date: string): number {
  return toUtcDate(date).getUTCDay();
}

export function isSunday(date: string): boolean {
  return dayOfWeek(date) === 0;
}

export function addDays(date: string, days: number): string {
  const dt = toUtcDate(date);
  dt.setUTCDate(dt.getUTCDate() + days);
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

export function isPastDate(date: string, now: Date): boolean {
  return date < bogotaToday(now);
}

/** HU-03-CA-01 / HU-03-CA-07: día habilitado en el calendario (no domingo, no pasado). */
export function isSelectableDate(date: string, now: Date): boolean {
  return isValidDateString(date) && !isSunday(date) && !isPastDate(date, now);
}

/* ------------------------------------------------------------------ */
/* Disponibilidad                                                       */
/* ------------------------------------------------------------------ */

/** HU-03-CA-05: el servicio completo cabe dentro de una misma franja. */
export function fitsInWorkBlock(startHour: number, durationMinutes: number): boolean {
  const end = startHour + durationMinutes / 60;
  return WORK_BLOCKS.some((b) => startHour >= b.start && end <= b.end);
}

/** Intervalos semiabiertos [inicio, fin): se superponen si a.inicio < b.fin && b.inicio < a.fin. */
export function intervalsOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number) {
  return aStart < bEnd && bStart < aEnd;
}

/** HU-03-CA-08: exactamente 2 horas sí cumple; menos no. */
export function meetsLeadTime(date: string, startHour: number, now: Date): boolean {
  return bogotaInstant(date, startHour) - now.getTime() >= MIN_LEAD_MS;
}

export type SlotProblem =
  | "datos-incompletos"
  | "fecha-invalida"
  | "domingo"
  | "fecha-pasada"
  | "hora-no-exacta"
  | "fuera-de-jornada"
  | "anticipacion"
  | "ocupado";

export const SLOT_PROBLEM_MESSAGES: Record<SlotProblem, string> = {
  "datos-incompletos": "Falta elegir el servicio, el profesional, la fecha o el horario.",
  "fecha-invalida": "La fecha seleccionada no es válida.",
  domingo: "Los domingos el salón permanece cerrado.",
  "fecha-pasada": "La fecha seleccionada ya pasó.",
  "hora-no-exacta": "Las citas solo comienzan en horas exactas.",
  "fuera-de-jornada": "El servicio no alcanza a completarse dentro de la jornada de atención.",
  anticipacion:
    "Este horario ya no cumple la anticipación mínima de 2 horas o ya pasó. Elige un horario posterior.",
  ocupado: "Este horario ya no está disponible: el profesional tiene otra cita en ese intervalo.",
};

export interface SlotQuery {
  date: string | null;
  startHour: number | null;
  serviceId: string | null;
  stylistId: string | null;
  reservations: readonly Reservation[];
  now: Date;
}

/** Devuelve el motivo por el que un horario NO es reservable, o null si es válido. */
export function checkSlot(q: SlotQuery): SlotProblem | null {
  const service = getService(q.serviceId);
  const stylist = getStylist(q.stylistId);
  if (!service || !stylist || !q.date || q.startHour === null) return "datos-incompletos";
  if (!isValidDateString(q.date)) return "fecha-invalida";
  if (isSunday(q.date)) return "domingo";
  if (isPastDate(q.date, q.now)) return "fecha-pasada";
  if (!Number.isInteger(q.startHour) || !CANDIDATE_STARTS.includes(q.startHour))
    return "hora-no-exacta";
  if (!fitsInWorkBlock(q.startHour, service.duration)) return "fuera-de-jornada";
  if (!meetsLeadTime(q.date, q.startHour, q.now)) return "anticipacion";
  const end = q.startHour + serviceHours(service);
  const conflict = q.reservations.some(
    (r) =>
      r.status === "confirmada" && // HU-09-CA-06: las canceladas no ocupan el intervalo
      r.stylistId === stylist.id && // agendas independientes por estilista
      r.date === q.date &&
      intervalsOverlap(q.startHour as number, end, r.startHour, r.endHour),
  );
  return conflict ? "ocupado" : null;
}

/** HU-03-CA-02: inicios válidos para el servicio completo con ese estilista y fecha. */
export function availableStarts(q: Omit<SlotQuery, "startHour">): number[] {
  return CANDIDATE_STARTS.filter((h) => checkSlot({ ...q, startHour: h }) === null);
}

/* ------------------------------------------------------------------ */
/* Cancelación                                                          */
/* ------------------------------------------------------------------ */

/** HU-09-CA-04 / HU-09-CA-05: cancelable si está confirmada y faltan 2 h o más. */
export function canCancel(r: Reservation, now: Date): boolean {
  return r.status === "confirmada" && bogotaInstant(r.date, r.startHour) - now.getTime() >= MIN_LEAD_MS;
}

/* ------------------------------------------------------------------ */
/* Código de reserva                                                    */
/* ------------------------------------------------------------------ */

// Sin caracteres ambiguos (0/O, 1/I) — 32 símbolos.
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const CODE_PREFIX = "PAS-";
export const CODE_RE = /^PAS-[A-Z0-9]{8}$/;

function randomBytes(n: number): Uint8Array {
  const bytes = new Uint8Array(n);
  const c = globalThis.crypto;
  if (c && typeof c.getRandomValues === "function") {
    c.getRandomValues(bytes);
  } else {
    for (let i = 0; i < n; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return bytes;
}

/** HU-06-CA-03 / HU-06-CA-04: código alfanumérico que no existe todavía. */
export function generateUniqueCode(
  existing: ReadonlySet<string>,
  random: (n: number) => Uint8Array = randomBytes,
): string {
  for (let attempt = 0; attempt < 1000; attempt++) {
    const bytes = random(8);
    let body = "";
    for (let i = 0; i < 8; i++) body += CODE_ALPHABET.charAt((bytes[i] ?? 0) & 31);
    const code = CODE_PREFIX + body;
    if (!existing.has(code)) return code;
  }
  throw new Error("No fue posible generar un código único.");
}

export function generateId(): string {
  const bytes = randomBytes(12);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Normaliza lo que escribe el usuario: mayúsculas, sin espacios, agrega «PAS-» si falta. */
export function normalizeCode(raw: string): string {
  const compact = raw.trim().toUpperCase().replace(/\s+/g, "");
  if (/^[A-Z0-9]{8}$/.test(compact)) return CODE_PREFIX + compact;
  if (/^PAS[A-Z0-9]{8}$/.test(compact)) return CODE_PREFIX + compact.slice(3);
  return compact;
}

/* ------------------------------------------------------------------ */
/* Validación de datos personales (HU-05)                               */
/* ------------------------------------------------------------------ */

export function validateName(value: string): string | null {
  const v = value.trim();
  if (!v) return "Ingresa tu nombre completo.";
  if (v.length < 3) return "El nombre parece demasiado corto.";
  if (v.length > 80) return "El nombre no puede superar 80 caracteres.";
  return null;
}

export function normalizePhone(value: string): string {
  return value.trim().replace(/\s+/g, "");
}

export function validatePhone(value: string): string | null {
  const v = normalizePhone(value);
  if (!v) return "Ingresa tu número de teléfono.";
  if (!/^\+?\d+$/.test(v))
    return "Usa solo números; puedes empezar con «+» para el indicativo. No uses letras ni símbolos.";
  const digits = v.replace("+", "").length;
  if (digits < 7 || digits > 15) return "El teléfono debe tener entre 7 y 15 dígitos.";
  return null;
}

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

export function validateEmail(value: string): string | null {
  const v = value.trim();
  if (!v) return "Ingresa tu correo electrónico.";
  if (v.length > 120 || !EMAIL_RE.test(v) || v.includes(".."))
    return "Escribe un correo válido, por ejemplo nombre@dominio.com.";
  return null;
}

/* ------------------------------------------------------------------ */
/* Control de consultas fallidas (HU-08) — simulación por navegador     */
/* ------------------------------------------------------------------ */

export interface LookupGuard {
  fails: number;
  lockedUntil: number | null;
}

export const EMPTY_GUARD: LookupGuard = { fails: 0, lockedUntil: null };

/** HU-08-CA-04: al terminar el bloqueo se desbloquea y reinicia el contador. */
export function refreshGuard(g: LookupGuard, nowMs: number): LookupGuard {
  if (g.lockedUntil !== null && nowMs >= g.lockedUntil) return { ...EMPTY_GUARD };
  return g;
}

export function isGuardLocked(g: LookupGuard, nowMs: number): boolean {
  return g.lockedUntil !== null && nowMs < g.lockedUntil;
}

/** HU-08-CA-01 / HU-08-CA-02: registra un fallo; al quinto activa 30 min de bloqueo. */
export function registerFailedLookup(g: LookupGuard, nowMs: number): LookupGuard {
  const fails = g.fails + 1;
  if (fails >= MAX_FAILED_LOOKUPS) return { fails, lockedUntil: nowMs + LOOKUP_LOCK_MS };
  return { fails, lockedUntil: null };
}

/* ------------------------------------------------------------------ */
/* Formato                                                              */
/* ------------------------------------------------------------------ */

export function formatHour(hour: number): string {
  if (hour === 12) return "12:00 m.";
  if (hour < 12) return `${hour}:00 a. m.`;
  return `${hour - 12}:00 p. m.`;
}

export function formatRange(start: number, end: number): string {
  return `${formatHour(start)} – ${formatHour(end)}`;
}

export function formatDuration(minutes: number): string {
  const h = minutes / 60;
  return h === 1 ? "1 hora" : `${h} horas`;
}

export function formatDateLong(date: string): string {
  const text = new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(toUtcDate(date));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatMonthTitle(year: number, monthIndex: number): string {
  const text = new Intl.DateTimeFormat("es-CO", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, monthIndex, 1)));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function toDateString(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
}
