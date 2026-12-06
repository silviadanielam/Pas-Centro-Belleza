import { useEffect, useRef } from "react";
import { Check, Info, X } from "lucide-react";
import { useNow } from "@/hooks/use-now";
import { useBooking, type Step } from "@/lib/booking-draft";
import { cn } from "@/lib/utils";
import { BookingSuccess } from "./BookingSuccess";
import { BookingSummary } from "./BookingSummary";
import { StepDateTime } from "./StepDateTime";
import { StepDetails } from "./StepDetails";
import { StepServiceStylist } from "./StepServiceStylist";

const STEPS: { n: Step; label: string }[] = [
  { n: 1, label: "Servicio y profesional" },
  { n: 2, label: "Fecha y horario" },
  { n: 3, label: "Datos y confirmación" },
];

/** Flujo único de agendamiento en tres pasos. */
export function BookingFlow() {
  const { draft, setStep, confirmation, slotNotice, dismissNotice } = useBooking();
  const now = useNow(30_000);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [draft.step]);

  if (confirmation) return <BookingSuccess reservation={confirmation} />;

  const canReach = (n: Step) =>
    n === 1 ||
    (n === 2 && Boolean(draft.serviceId && draft.stylistId)) ||
    (n === 3 && Boolean(draft.serviceId && draft.stylistId && draft.date && draft.startHour !== null));

  const currentLabel = STEPS.find((s) => s.n === draft.step)?.label ?? "Servicio y profesional";

  return (
    <div>
      <nav aria-label="Progreso de la reserva">
        <ol className="grid grid-cols-3 gap-2 sm:gap-4">
          {STEPS.map((s) => {
            const done = s.n < draft.step;
            const active = s.n === draft.step;
            return (
              <li key={s.n}>
                <button
                  type="button"
                  onClick={() => canReach(s.n) && setStep(s.n)}
                  disabled={!canReach(s.n)}
                  aria-current={active ? "step" : undefined}
                  className="group flex w-full flex-col gap-2 text-left disabled:cursor-not-allowed"
                >
                  <span className={cn("h-1 rounded-full transition-colors", done || active ? "bg-primary" : "bg-border")} />
                  <span className="flex items-center gap-2">
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                        active && "bg-primary text-primary-foreground",
                        done && "bg-accent text-accent-foreground",
                        !active && !done && "bg-muted text-muted-foreground",
                      )}
                    >
                      {done ? <Check className="size-3.5" aria-hidden /> : s.n}
                    </span>
                    <span
                      className={cn(
                        "hidden text-sm sm:inline",
                        active ? "font-semibold text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {s.label}
                    </span>
                    <span className="sr-only sm:hidden">{s.label}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section aria-labelledby="paso-titulo">
          <p className="eyebrow">Paso {draft.step} de 3</p>
          <h2 id="paso-titulo" ref={headingRef} tabIndex={-1} className="mt-1 scroll-mt-24 text-3xl font-semibold outline-none sm:text-4xl">
            {currentLabel}
          </h2>

          {slotNotice && (
            <div role="status" className="mt-4 flex items-start gap-3 rounded-xl bg-accent/70 px-4 py-3 text-sm text-accent-foreground">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              <p className="flex-1">{slotNotice}</p>
              <button type="button" onClick={dismissNotice} aria-label="Cerrar aviso" className="rounded-full p-0.5 hover:bg-background/60">
                <X className="size-4" />
              </button>
            </div>
          )}

          <div className="mt-6">
            {draft.step === 1 && <StepServiceStylist />}
            {draft.step === 2 && <StepDateTime now={now} />}
            {draft.step === 3 && <StepDetails />}
          </div>
        </section>

        {draft.step !== 3 && (
          <aside aria-label="Tu selección" className="h-fit rounded-2xl border border-border bg-secondary/60 p-5 lg:sticky lg:top-24">
            <p className="font-display text-xl font-semibold">Tu cita</p>
            <div className="mt-2">
              <BookingSummary draft={draft} />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
