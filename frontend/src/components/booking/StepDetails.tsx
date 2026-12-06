import { useRef, useState, type ComponentProps, type FormEvent } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { validateEmail, validateName, validatePhone } from "@/lib/booking";
import { useBooking, type BookingConfirmation } from "@/lib/booking-draft";
import { BookingSummary } from "./BookingSummary";
import { API_BASE } from "@/lib/api";

type Field = "name" | "phone" | "email";
const VALIDATORS: Record<Field, (v: string) => string | null> = {
  name: validateName,
  phone: validatePhone,
  email: validateEmail,
};

/** Paso 3 (HU-05 / HU-06): datos personales, resumen y confirmación con revalidación. */
export function StepDetails() {
  const { draft, setField, setStep, clearSlot, setConfirmation } = useBooking();
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [conflict, setConflict] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const refs = { name: useRef<HTMLInputElement>(null), phone: useRef<HTMLInputElement>(null), email: useRef<HTMLInputElement>(null) };

  const selectionsComplete = Boolean(draft.serviceId && draft.stylistId && draft.date && draft.startHour !== null);

  const validateField = (f: Field, v: string) => {
    const msg = VALIDATORS[f](v);
    setErrors((e) => ({ ...e, [f]: msg ?? undefined }));
    return msg;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setConflict(null);
    setFailure(null);

    const next: Partial<Record<Field, string>> = {};
    (Object.keys(VALIDATORS) as Field[]).forEach((f) => {
      const msg = VALIDATORS[f](draft[f]);
      if (msg) next[f] = msg;
    });
    setErrors(next);
    const firstInvalid = (["name", "phone", "email"] as Field[]).find((f) => next[f]);
    if (firstInvalid) {
      refs[firstInvalid].current?.focus();
      return;
    }
    if (!selectionsComplete) {
      setFailure("Falta elegir el servicio, el profesional, la fecha o el horario antes de confirmar.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE}/api/reservas`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            serviceId: draft.serviceId,
            stylistId: draft.stylistId,
            date: draft.date,
            startHour: draft.startHour,
            name: draft.name,
            phone: draft.phone,
            email: draft.email,
          }),
        }
      );

      if (response.status === 409) {
        setConflict(
          "El horario ya no está disponible o no cumple las condiciones de reserva."
        );
        return;
      }

      if (response.status === 400) {
        setFailure(
          "Revisa los datos ingresados y las condiciones de la reserva."
        );
        return;
      }

      if (!response.ok) {
        throw new Error("No fue posible registrar la reserva.");
      }

      const resultado =
        (await response.json()) as Omit<BookingConfirmation, "name">;

      setConfirmation({
        ...resultado,
        name: draft.name.trim().replace(/\s+/g, " "),
      });

    } catch (error) {
      console.error("Error al registrar la cita:", error);

      setFailure(
        "No fue posible confirmar la cita. Verifica que el servidor esté funcionando e inténtalo nuevamente."
      );

    } finally {
      setSubmitting(false);
    }

  };

  const field = (f: Field, label: string, props: ComponentProps<typeof Input>, hint?: string) => {
    const err = errors[f];
    const describedBy = [hint && `${f}-hint`, err && `${f}-error`].filter(Boolean).join(" ") || undefined;
    return (
      <div className="space-y-1.5">
        <Label htmlFor={`campo-${f}`} className="text-sm font-semibold">
          {label} <span className="text-destructive" aria-hidden>*</span>
        </Label>
        <Input
          id={`campo-${f}`}
          ref={refs[f]}
          value={draft[f]}
          onChange={(e) => {
            setField(f, e.target.value);
            if (errors[f]) validateField(f, e.target.value);
          }}
          onBlur={(e) => e.target.value && validateField(f, e.target.value)}
          aria-invalid={Boolean(err)}
          aria-describedby={describedBy}
          aria-required
          className="h-11 rounded-xl bg-background aria-[invalid=true]:border-destructive"
          {...props}
        />
        {hint && (
          <p id={`${f}-hint`} className="text-xs text-muted-foreground">
            {hint}
          </p>
        )}
        {err && (
          <p id={`${f}-error`} className="text-sm text-destructive">
            {err}
          </p>
        )}
      </div>
    );
  };

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <fieldset className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6">
          <legend className="sr-only">Tus datos</legend>
          <p className="text-sm text-muted-foreground">Todos los campos son obligatorios.</p>
          {field("name", "Nombre completo", { autoComplete: "name", maxLength: 80 })}
          {field(
            "phone",
            "Teléfono",
            { type: "tel", autoComplete: "tel", inputMode: "tel", maxLength: 20 },
            "Entre 7 y 15 dígitos. Puedes empezar con «+» para el indicativo.",
          )}
          {field("email", "Correo electrónico", { type: "email", autoComplete: "email", maxLength: 120 })}
        </fieldset>

        <section aria-labelledby="resumen-titulo" className="rounded-2xl border border-border bg-secondary/60 p-5 sm:p-6">
          <h3 id="resumen-titulo" className="text-xl font-semibold">
            Resumen de tu cita
          </h3>
          <div className="mt-3">
            <BookingSummary draft={draft} name={draft.name} />
          </div>
        </section>
      </div>

      {conflict && (
        <div role="alert" className="rounded-2xl border border-warning/30 bg-warning-soft p-5">
          <p className="flex items-center gap-2 font-semibold text-warning">
            <AlertTriangle className="size-4" aria-hidden /> No pudimos confirmar este horario
          </p>
          <p className="mt-2 text-sm">{conflict} Tu cita no se registró.</p>
          <Button
            type="button"
            size="sm"
            className="mt-4"
            onClick={() => {
              clearSlot();
              setStep(2);
            }}
          >
            Elegir otro horario
          </Button>
        </div>
      )}

      {failure && (
        <p role="alert" className="rounded-xl bg-destructive-soft px-4 py-3 text-sm text-destructive">
          {failure}
        </p>
      )}

      <div className="flex flex-wrap justify-between gap-3">
        <Button type="button" variant="outline" size="lg" onClick={() => setStep(2)} disabled={submitting}>
          Anterior
        </Button>
        <Button type="submit" size="lg" variant="rose" disabled={submitting} aria-busy={submitting}>
          {submitting ? (
            <>
              <Loader2 className="animate-spin" aria-hidden /> Confirmando…
            </>
          ) : (
            "Confirmar cita"
          )}
        </Button>
      </div>
    </form>
  );
}
