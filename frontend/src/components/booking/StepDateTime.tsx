import { useCallback, useEffect, useState } from "react";
import { CalendarX2, Info, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  bogotaToday,
  formatDateLong,
  formatRange,
  getService,
  getStylist,
  isPastDate,
  isSunday,
  serviceHours,
} from "@/lib/booking";
import { useBooking } from "@/lib/booking-draft";
import { API_BASE } from "@/lib/api";
import { cn } from "@/lib/utils";
import { DateCalendar, type DayStatus } from "./DateCalendar";

interface Props {
  now: Date | null;
}

interface MonthState {
  key: string;
  status: "loading" | "ready" | "error";
  slots: Record<string, number[]>;
}

interface DayState {
  key: string;
  status: "loading" | "ready" | "error";
  slots: number[];
}

export function StepDateTime({ now }: Props) {
  const { draft, setDate, setSlot, clearSlot, setStep } = useBooking();

  const [error, setError] = useState<string | null>(null);

  const [visibleMonth, setVisibleMonth] = useState<{
    year: number;
    month: number;
  } | null>(null);

  const [monthState, setMonthState] = useState<MonthState | null>(null);
  const [dayState, setDayState] = useState<DayState | null>(null);

  const [monthRetry, setMonthRetry] = useState(0);
  const [dayRetry, setDayRetry] = useState(0);

  const service = getService(draft.serviceId);
  const stylist = getStylist(draft.stylistId);

  // Recibir el mes visible desde DateCalendar.
  const onMonthChange = useCallback((year: number, month: number) => {
    setVisibleMonth((current) => {
      if (current?.year === year && current.month === month) {
        return current;
      }
      return { year, month };
    });
  }, []);

  const monthKey =
    visibleMonth && draft.serviceId && draft.stylistId
      ? `${draft.serviceId}|${draft.stylistId}|${visibleMonth.year}|${visibleMonth.month}`
      : null;

  const dayKey =
    draft.date && draft.serviceId && draft.stylistId
      ? `${draft.serviceId}|${draft.stylistId}|${draft.date}`
      : null;

  // Consultar la disponibilidad del mes en Spring Boot.
  useEffect(() => {
    if (!monthKey) return;

    const controller = new AbortController();

    setMonthState({
      key: monthKey,
      status: "loading",
      slots: {},
    });

    const [servicioId, estilistaId, anio, mes] = monthKey.split("|") as [string, string, string, string];

    const params = new URLSearchParams({
      servicioId,
      estilistaId,
      anio,
      mes,
    });

    async function consultarMes() {
      try {
        const response = await fetch(
          `${API_BASE}/api/disponibilidad/mes?${params}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Error al consultar el mes.");
        }

        const data =
          (await response.json()) as Record<string, number[]>;

        if (!controller.signal.aborted) {
          setMonthState({
            key: monthKey!,
            status: "ready",
            slots: data,
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setMonthState({
            key: monthKey!,
            status: "error",
            slots: {},
          });
        }
      }
    }

    void consultarMes();

    return () => controller.abort();
  }, [monthKey, monthRetry]);

  // Consultar los horarios de la fecha seleccionada.
  useEffect(() => {
    if (!dayKey) return;

    const controller = new AbortController();

    setDayState({
      key: dayKey,
      status: "loading",
      slots: [],
    });

    const [servicioId, estilistaId, fecha] = dayKey.split("|") as [string, string, string];

    const params = new URLSearchParams({
      servicioId,
      estilistaId,
      fecha,
    });

    async function consultarDia() {
      try {
        const response = await fetch(
          `${API_BASE}/api/disponibilidad?${params}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Error al consultar la fecha.");
        }

        const data = (await response.json()) as number[];

        if (!controller.signal.aborted) {
          setDayState({
            key: dayKey!,
            status: "ready",
            slots: data,
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setDayState({
            key: dayKey!,
            status: "error",
            slots: [],
          });
        }
      }
    }

    void consultarDia();

    return () => controller.abort();
  }, [dayKey, dayRetry]);

  // Utilizar únicamente respuestas de la selección actual.
  const currentMonth =
    monthState?.key === monthKey ? monthState : null;

  const currentDay =
    dayState?.key === dayKey ? dayState : null;

  const monthLoading =
    Boolean(monthKey) &&
    (!currentMonth || currentMonth.status === "loading");

  const monthError = currentMonth?.status === "error";

  const checking =
    Boolean(draft.date) &&
    (!currentDay || currentDay.status === "loading");

  const dayError = currentDay?.status === "error";

  const slots =
    currentDay?.status === "ready" ? currentDay.slots : [];

  // Desmarcar un horario si el backend indica que ya no es válido.
  useEffect(() => {
    if (
      draft.startHour !== null &&
      currentDay?.status === "ready" &&
      !currentDay.slots.includes(draft.startHour)
    ) {
      clearSlot(
        "El horario que habías elegido ya no está disponible. Elige otro, por favor."
      );
    }
  }, [currentDay, draft.startHour, clearSlot]);

  // Limpiar fechas pasadas o domingos.
  useEffect(() => {
    if (
      now &&
      draft.date &&
      (isPastDate(draft.date, now) || isSunday(draft.date))
    ) {
      setDate(null);
    }
  }, [now, draft.date, setDate]);

  if (!service || !stylist) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6">
        <p className="text-sm">
          Primero elige un servicio y un profesional para consultar la disponibilidad.
        </p>
        <Button
          className="mt-4"
          variant="outline"
          onClick={() => setStep(1)}
        >
          Ir a servicio y profesional
        </Button>
      </div>
    );
  }

  if (!now) {
    return (
      <div
        className="grid gap-6 lg:grid-cols-2"
        aria-busy="true"
        aria-label="Cargando disponibilidad"
      >
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  const today = bogotaToday(now);

  const getStatus = (date: string): DayStatus => {
    if (isSunday(date)) return "cerrado";
    if (isPastDate(date, now)) return "pasado";

    if (!currentMonth || monthLoading) return "cargando";
    if (monthError) return "error";

    const horarios = currentMonth.slots[date] ?? [];

    return horarios.length > 0 ? "disponible" : "sin-cupos";
  };

  const pickDate = (date: string) => {
    setError(null);
    setDate(date);
    setDayRetry((n) => n + 1);
  };

  const next = () => {
    if (
      !draft.date ||
      draft.startHour === null ||
      currentDay?.status !== "ready" ||
      !slots.includes(draft.startHour)
    ) {
      setError(
        "Selecciona un horario disponible y espera a que termine la consulta."
      );
      return;
    }

    setStep(3);
  };

  return (
    <div className="space-y-8">
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-taupe" aria-hidden />
        Las citas comienzan en horas exactas y se reservan con al menos
        2 horas de anticipación. Domingos cerrado.
      </p>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <DateCalendar
            today={today}
            selected={draft.date}
            getStatus={getStatus}
            onSelect={pickDate}
            onMonthChange={onMonthChange}
          />

          {monthLoading && (
            <p role="status" className="text-sm text-muted-foreground">
              Consultando los horarios del mes…
            </p>
          )}

          {monthError && (
            <div role="alert" className="space-y-2 text-sm">
              <p className="text-destructive">
                No fue posible consultar la disponibilidad del mes.
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setMonthRetry((n) => n + 1)}
              >
                Reintentar
              </Button>
            </div>
          )}
        </div>

        <section
          aria-labelledby="horarios-titulo"
          className="rounded-2xl border border-border bg-card p-5 shadow-soft"
        >
          <h3 id="horarios-titulo" className="text-xl font-semibold">
            Horarios disponibles
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">
            {service.name} · {stylist.name}
          </p>

          <div className="mt-5" aria-live="polite">
            {!draft.date ? (
              <p className="rounded-xl bg-muted px-4 py-6 text-center text-sm text-muted-foreground">
                Selecciona un día en el calendario para ver los horarios.
              </p>
            ) : checking ? (
              <p className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Consultando disponibilidad…
              </p>
            ) : dayError ? (
              <div role="alert" className="space-y-3">
                <p className="text-sm text-destructive">
                  No pudimos consultar los horarios. Comprueba la conexión con el servidor.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setDayRetry((n) => n + 1)}
                >
                  Reintentar
                </Button>
              </div>
            ) : slots.length === 0 ? (
              <div className="rounded-xl bg-warning-soft p-5 text-sm">
                <p className="flex items-center gap-2 font-semibold text-warning">
                  <CalendarX2 className="size-4" aria-hidden />
                  No hay horarios disponibles
                </p>
                <p className="mt-2 text-foreground">
                  {stylist.name} no tiene espacio suficiente para
                  «{service.name}» el{" "}
                  {formatDateLong(draft.date).toLowerCase()}.
                  Prueba con otra fecha, otro profesional u otro servicio.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDate(null)}
                  >
                    Elegir otra fecha
                  </Button>
                  <Button
                    size="sm"
                    variant="soft"
                    onClick={() => setStep(1)}
                  >
                    Cambiar profesional o servicio
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <p className="mb-3 text-sm font-medium">
                  {formatDateLong(draft.date)}
                </p>

                <div
                  role="radiogroup"
                  aria-label="Horario de inicio"
                  className="grid gap-2 sm:grid-cols-2"
                >
                  {slots.map((h) => {
                    const selected = draft.startHour === h;

                    return (
                      <button
                        key={h}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setError(null);
                          setSlot(h);
                        }}
                        className={cn(
                          "rounded-xl border px-4 py-3 text-sm font-semibold transition-colors",
                          selected
                            ? "border-primary bg-primary text-primary-foreground shadow-soft"
                            : "border-border bg-background hover:border-rose hover:bg-accent"
                        )}
                      >
                        {formatRange(
                          h,
                          h + serviceHours(service)
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-destructive-soft px-4 py-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap justify-between gap-3">
        <Button
          variant="outline"
          size="lg"
          onClick={() => setStep(1)}
        >
          Anterior
        </Button>

        <Button size="lg" onClick={next}>
          Siguiente: tus datos
        </Button>
      </div>
    </div>
  );
}

