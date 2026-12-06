import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatDateLong, formatMonthTitle, parseDateParts, toDateString } from "@/lib/booking";
import { cn } from "@/lib/utils";

export type DayStatus = "disponible" | "sin-cupos" | "cerrado" | "pasado" | "cargando" | "error";

interface Props {
  today: string;
  selected: string | null;
  getStatus: (date: string) => DayStatus;
  onSelect: (date: string) => void;
  onMonthChange?: (year: number, month: number) => void;
}

const WEEKDAYS = [
  { short: "Lu", long: "lunes" },
  { short: "Ma", long: "martes" },
  { short: "Mi", long: "miércoles" },
  { short: "Ju", long: "jueves" },
  { short: "Vi", long: "viernes" },
  { short: "Sá", long: "sábado" },
  { short: "Do", long: "domingo" },
];

const STATUS_LABEL: Record<DayStatus, string> = {
  disponible: "con horarios disponibles",
  "sin-cupos": "sin cupos para esta selección",
  cerrado: "cerrado",
  pasado: "fecha pasada",
  cargando: "consultando disponibilidad",
  error: "no se pudo consultar la disponibilidad",
};

/** Calendario mensual (HU-03-CA-01): domingos y fechas pasadas no seleccionables. */
export function DateCalendar({ today, selected, getStatus, onSelect, onMonthChange }: Props) {
  const [iy, im] = parseDateParts(selected ?? today);
  const [view, setView] = useState({ y: iy, m: im - 1 });

  useEffect(() => {
    onMonthChange?.(view.y, view.m + 1);
  }, [view.y, view.m, onMonthChange]);

  const [ty, tm] = parseDateParts(today);
  const canGoBack = view.y > ty || (view.y === ty && view.m > tm - 1);

  const first = new Date(Date.UTC(view.y, view.m, 1));
  const offset = (first.getUTCDay() + 6) % 7; // semana inicia en lunes
  const daysInMonth = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();

  const cells: (string | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => toDateString(view.y, view.m, i + 1)),
  ];

  const shift = (delta: number) =>
    setView((v) => {
      const d = new Date(Date.UTC(v.y, v.m + delta, 1));
      return { y: d.getUTCFullYear(), m: d.getUTCMonth() };
    });

  const title = formatMonthTitle(view.y, view.m);

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => shift(-1)}
          disabled={!canGoBack}
          className="inline-flex size-9 items-center justify-center rounded-full hover:bg-secondary disabled:opacity-30"
          aria-label="Mes anterior"
        >
          <ChevronLeft className="size-5" />
        </button>
        <p className="font-display text-xl font-semibold" aria-live="polite">
          {title}
        </p>
        <button
          type="button"
          onClick={() => shift(1)}
          className="inline-flex size-9 items-center justify-center rounded-full hover:bg-secondary"
          aria-label="Mes siguiente"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div role="group" aria-label={`Calendario de ${title}`} className="grid grid-cols-7 gap-1 text-center">
        <div className="contents">
          {WEEKDAYS.map((w) => (
            <div key={w.short} aria-hidden title={w.long} className="pb-2 text-xs font-semibold text-muted-foreground">
              {w.short}
            </div>
          ))}
        </div>
        <div className="contents">
          {cells.map((date, i) => {
            if (!date) return <div key={`e-${i}`} aria-hidden />;
            const status = getStatus(date);
            const disabled = status === "cerrado" || status === "pasado" || status === "cargando" || status === "error";
            const isSelected = selected === date;
            const isToday = date === today;
            return (
              <div key={date}>
                <button
                  type="button"
                  disabled={disabled}
                  aria-pressed={isSelected}
                  aria-label={`${formatDateLong(date)}${isToday ? " (hoy)" : ""}, ${STATUS_LABEL[status]}`}
                  onClick={() => onSelect(date)}
                  className={cn(
                    "relative mx-auto flex aspect-square w-full max-w-11 flex-col items-center justify-center rounded-full text-sm transition-colors",
                    disabled && "cursor-not-allowed text-muted-foreground/40 line-through decoration-muted-foreground/30",
                    !disabled && !isSelected && "hover:bg-accent",
                    status === "sin-cupos" && !isSelected && "text-muted-foreground",
                    status === "disponible" && !isSelected && "font-semibold text-foreground",
                    isSelected && "bg-primary font-semibold text-primary-foreground shadow-soft",
                    isToday && !isSelected && "ring-1 ring-rose",
                  )}
                >
                  {Number(date.slice(8))}
                  {!disabled && (
                    <span
                      aria-hidden
                      className={cn(
                        "absolute bottom-1 size-1 rounded-full",
                        status === "disponible" ? (isSelected ? "bg-primary-foreground" : "bg-rose") : "bg-transparent",
                      )}
                    />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Leyenda">
        <li className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-rose" aria-hidden /> Con horarios
        </li>
        <li>Sin punto: sin cupos</li>
        <li className="line-through">Tachado: cerrado o pasado</li>
      </ul>
    </div>
  );
}
