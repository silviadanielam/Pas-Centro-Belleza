import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Reservation, ServiceId } from "./booking";

/**
 * Estado del formulario de agendamiento y del campo de consulta, compartido entre
 * páginas para que la información se conserve al navegar (y al recargar la pestaña).
 */
export type Step = 1 | 2 | 3;

export type BookingConfirmation = Pick<
  Reservation,
  | "code"
  | "status"
  | "name"
  | "serviceId"
  | "stylistId"
  | "date"
  | "startHour"
  | "endHour"
>;

export interface Draft {
  step: Step;
  serviceId: ServiceId | null;
  stylistId: string | null;
  date: string | null;
  startHour: number | null;
  name: string;
  phone: string;
  email: string;
}

const EMPTY_DRAFT: Draft = {
  step: 1,
  serviceId: null,
  stylistId: null,
  date: null,
  startHour: null,
  name: "",
  phone: "",
  email: "",
};

interface Ctx {
  draft: Draft;
  /** Aviso cuando un cambio desmarcó el horario elegido (HU-02-CA-07). */
  slotNotice: string | null;
  confirmation: BookingConfirmation | null;
  lookupCode: string;
  setService: (id: ServiceId) => void;
  setStylist: (id: string) => void;
  setDate: (date: string | null) => void;
  setSlot: (hour: number | null) => void;
  clearSlot: (notice?: string) => void;
  setStep: (step: Step) => void;
  setField: (field: "name" | "phone" | "email", value: string) => void;
  setConfirmation: (r: BookingConfirmation | null) => void;
  resetDraft: () => void;
  setLookupCode: (code: string) => void;
  dismissNotice: () => void;
}

const BookingContext = createContext<Ctx | null>(null);
const SESSION_KEY = "pas-centro-belleza:borrador:v1";

export function BookingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [slotNotice, setSlotNotice] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);
  const [lookupCode, setLookupCode] = useState("");
  const loaded = useRef(false);

  // Recuperar el borrador de esta pestaña tras la hidratación.
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(SESSION_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === "object") {
          if (p.draft) setDraft({ ...EMPTY_DRAFT, ...p.draft });
          if (p.confirmation) setConfirmation(p.confirmation);
          if (typeof p.lookupCode === "string") setLookupCode(p.lookupCode);
        }
      }
    } catch {
      /* borrador no disponible: se empieza de cero */
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify({ draft, confirmation, lookupCode }));
    } catch {
      /* no es crítico */
    }
  }, [draft, confirmation, lookupCode]);

  const setService = useCallback((id: ServiceId) => {
    setDraft((d) => {
      if (d.serviceId === id) return d;
      if (d.startHour !== null)
        setSlotNotice("Cambiaste el servicio: la duración se actualizó y debes elegir de nuevo el horario.");
      return { ...d, serviceId: id, startHour: null };
    });
  }, []);

  const setStylist = useCallback((id: string) => {
    setDraft((d) => {
      if (d.stylistId === id) return d;
      if (d.startHour !== null)
        setSlotNotice("Cambiaste el profesional: consulta su disponibilidad y elige de nuevo el horario.");
      return { ...d, stylistId: id, startHour: null };
    });
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      draft,
      slotNotice,
      confirmation,
      lookupCode,
      setService,
      setStylist,
      setDate: (date) => setDraft((d) => ({ ...d, date, startHour: null })),
      setSlot: (hour) => {
        setSlotNotice(null);
        setDraft((d) => ({ ...d, startHour: hour }));
      },
      clearSlot: (notice) => {
        if (notice) setSlotNotice(notice);
        setDraft((d) => ({ ...d, startHour: null }));
      },
      setStep: (step) => setDraft((d) => ({ ...d, step })),
      setField: (field, v) => setDraft((d) => ({ ...d, [field]: v })),
      setConfirmation,
      resetDraft: () => {
        setDraft(EMPTY_DRAFT);
        setSlotNotice(null);
        setConfirmation(null);
      },
      setLookupCode,
      dismissNotice: () => setSlotNotice(null),
    }),
    [draft, slotNotice, confirmation, lookupCode, setService, setStylist],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking debe usarse dentro de BookingProvider");
  return ctx;
}
