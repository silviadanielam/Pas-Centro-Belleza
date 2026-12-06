import { useState } from "react";
import { Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SERVICES, STYLISTS, formatDuration } from "@/lib/booking";
import { useBooking } from "@/lib/booking-draft";
import { cn } from "@/lib/utils";

const optionBase =
  "relative flex w-full items-start gap-3 rounded-2xl border bg-card p-4 text-left transition-all hover:border-rose/60 hover:shadow-soft";
const optionSelected = "border-primary ring-1 ring-primary shadow-soft";

/** Paso 1 (HU-02): servicio y profesional en cualquier orden. */
export function StepServiceStylist() {
  const { draft, setService, setStylist, setStep } = useBooking();
  const [error, setError] = useState<string | null>(null);

  const next = () => {
    const missing = [!draft.serviceId && "un servicio", !draft.stylistId && "un profesional"].filter(Boolean);
    if (missing.length) {
      setError(`Para continuar, elige ${missing.join(" y ")}.`);
      return;
    }
    setError(null);
    setStep(2);
  };

  return (
    <div className="space-y-10">
      <p className="text-sm text-muted-foreground">Puedes elegir primero el servicio o primero el profesional.</p>

      <fieldset>
        <legend className="font-display text-2xl font-semibold">Servicio</legend>
        <div role="radiogroup" aria-label="Servicio" className="mt-4 grid gap-3 sm:grid-cols-2">
          {SERVICES.map((s) => {
            const selected = draft.serviceId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setService(s.id);
                  setError(null);
                }}
                className={cn(optionBase, selected ? optionSelected : "border-border")}
              >
                <span className="flex-1">
                  <span className="block font-semibold text-foreground">{s.name}</span>
                  <span className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Clock className="size-3.5" aria-hidden /> {formatDuration(s.duration)}
                  </span>
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border",
                    selected ? "border-primary bg-primary text-primary-foreground" : "border-input",
                  )}
                >
                  {selected && <Check className="size-3" />}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-display text-2xl font-semibold">Profesional</legend>
        <div role="radiogroup" aria-label="Profesional" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {STYLISTS.map((st, i) => {
            const selected = draft.stylistId === st.id;
            return (
              <button
                key={st.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setStylist(st.id);
                  setError(null);
                }}
                className={cn(optionBase, "flex-col items-center text-center", selected ? optionSelected : "border-border")}
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex size-12 items-center justify-center rounded-full font-display text-xl font-semibold",
                    selected ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground",
                  )}
                >
                  {i + 1}
                </span>
                <span className="text-sm font-semibold">{st.name}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="rounded-xl bg-destructive-soft px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <Button size="lg" onClick={next}>
          Siguiente: fecha y horario
        </Button>
      </div>
    </div>
  );
}
