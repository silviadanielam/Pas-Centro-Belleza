import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Info, Loader2, Lock, Search, ShieldAlert } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNow } from "@/hooks/use-now";
import {
  MIN_LEAD_MS,
  bogotaInstant,
  formatDateLong,
  formatDuration,
  formatRange,
  getService,
  getStylist,
  type Reservation,
} from "@/lib/booking";
import { useBooking } from "@/lib/booking-draft";
import { cn } from "@/lib/utils";
import { StatusBadge } from "./StatusBadge";
import { API_BASE } from "@/lib/api";

type ReservaApi = Pick<
  Reservation,
  | "code"
  | "status"
  | "serviceId"
  | "stylistId"
  | "date"
  | "startHour"
  | "endHour"
>;

interface ErrorApi {
  mensaje?: string;
  intentosRestantes?: number | null;
  bloqueadoHasta?: string | null;
}

type Message = {
  tone: "error" | "info" | "success";
  text: string;
} | null;

function formatRemaining(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// Las operaciones de consulta y cancelación usan Spring Boot.
async function enviarCodigo(ruta: string, code: string) {
  const response = await fetch(`${API_BASE}${ruta}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ code }),
  });

  const data: unknown = await response.json().catch(() => null);

  return { response, data };
}

/** Mi reserva: consulta, bloqueo y cancelación mediante Spring Boot. */
export function LookupPanel() {
  const { lookupCode, setLookupCode } = useBooking();
  const now = useNow(1000);

  const [reservation, setReservation] = useState<ReservaApi | null>(null);
  const [lockedUntil, setLockedUntil] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const [message, setMessage] = useState<Message>(null);
  const [loading, setLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  // El bloqueo viene del servidor, no de localStorage.
  const lockRemaining =
    lockedUntil && now
      ? Math.max(0, Date.parse(lockedUntil) - now.getTime())
      : 0;

  const locked = lockRemaining > 0;

  // Actualizar el contador visual cuando termina el bloqueo.
  useEffect(() => {
    if (
      lockedUntil &&
      now &&
      now.getTime() >= Date.parse(lockedUntil)
    ) {
      setLockedUntil(null);
    }
  }, [lockedUntil, now]);

  const registrarBloqueo = (data: ErrorApi) => {
    if (
      data.bloqueadoHasta &&
      Number.isFinite(Date.parse(data.bloqueadoHasta))
    ) {
      setLockedUntil(data.bloqueadoHasta);
      setMessage(null);
    } else {
      setMessage({
        tone: "error",
        text: "Las consultas están temporalmente bloqueadas.",
      });
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (loading || locked) return;

    setMessage(null);

    if (!lookupCode.trim()) {
      setInputError("Ingresa el código de tu reserva para consultarla.");
      inputRef.current?.focus();
      return;
    }

    setInputError(null);
    setReservation(null);
    setLoading(true);

    try {
      const { response, data } = await enviarCodigo(
        "/api/reservas/consulta",
        lookupCode
      );

      if (response.ok) {
        const encontrada = data as ReservaApi;

        if (!encontrada || typeof encontrada.code !== "string") {
          throw new Error("Respuesta de reserva inválida.");
        }

        setReservation(encontrada);
        setLockedUntil(null);
      } else if (response.status === 404) {
        const error = (data ?? {}) as ErrorApi;

        setMessage({
          tone: "error",
          text:
            "No encontramos ninguna cita con ese código. " +
            "Verifícalo e inténtalo de nuevo. " +
            (typeof error.intentosRestantes === "number"
              ? `Intentos restantes: ${error.intentosRestantes}.`
              : ""),
        });
      } else if (response.status === 429) {
        registrarBloqueo((data ?? {}) as ErrorApi);
      } else if (response.status === 400) {
        setInputError("Ingresa un código de reserva válido.");
      } else {
        throw new Error("Error al consultar la reserva.");
      }
    } catch (error) {
      console.error("Error al consultar:", error);
      setMessage({
        tone: "error",
        text: "No fue posible consultar la reserva. Verifica la conexión con el servidor e inténtalo nuevamente.",
      });
    } finally {
      setLoading(false);
    }
  };

  const confirmCancel = async () => {
    if (!reservation || cancelling || locked) return;

    setCancelling(true);
    setMessage(null);

    try {
      const { response, data } = await enviarCodigo(
        "/api/reservas/cancelar",
        reservation.code
      );

      if (response.ok) {
        const actualizada = data as ReservaApi;

        if (!actualizada || typeof actualizada.code !== "string") {
          throw new Error("Respuesta de cancelación inválida.");
        }

        setReservation(actualizada);
        setMessage({
          tone: "success",
          text: "Tu cita fue cancelada correctamente. El horario quedó disponible para otras reservas.",
        });
      } else if (response.status === 409) {
        setMessage({
          tone: "error",
          text: "No es posible cancelar esta cita. Puede que ya esté cancelada o que no cumpla las dos horas de anticipación. Consulta nuevamente tu código para actualizar la información.",
        });
      } else if (response.status === 404) {
        setReservation(null);
        setMessage({
          tone: "error",
          text: "No encontramos la cita. Vuelve a consultarla con tu código.",
        });
      } else if (response.status === 429) {
        setReservation(null);
        registrarBloqueo((data ?? {}) as ErrorApi);
      } else {
        throw new Error("Error al cancelar la reserva.");
      }
    } catch (error) {
      console.error("Error al cancelar:", error);
      setMessage({
        tone: "error",
        text: "No fue posible cancelar la cita. Verifica la conexión con el servidor e inténtalo nuevamente.",
      });
    } finally {
      setCancelling(false);
    }
  };

  const service = reservation
    ? getService(reservation.serviceId)
    : undefined;

  const stylist = reservation
    ? getStylist(reservation.stylistId)
    : undefined;

  // Orientación visual: Java verifica nuevamente el plazo al cancelar.
  const cancellable = Boolean(
    reservation &&
      now &&
      reservation.status === "confirmada" &&
      bogotaInstant(reservation.date, reservation.startHour) -
        now.getTime() >= MIN_LEAD_MS
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <form
        noValidate
        onSubmit={onSubmit}
        className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
      >
        <Label htmlFor="codigo-reserva" className="text-sm font-semibold">
          Código de reserva
        </Label>

        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <Input
            id="codigo-reserva"
            ref={inputRef}
            value={lookupCode}
            onChange={(e) => {
              setLookupCode(e.target.value);
              if (inputError) setInputError(null);
            }}
            placeholder="PAS-XXXXXXXX"
            autoComplete="off"
            spellCheck={false}
            maxLength={20}
            disabled={locked}
            aria-invalid={Boolean(inputError)}
            aria-describedby={
              inputError ? "codigo-error" : "codigo-ayuda"
            }
            className="h-12 rounded-xl bg-background font-mono text-lg tracking-widest uppercase aria-[invalid=true]:border-destructive"
          />

          <Button
            type="submit"
            size="xl"
            disabled={loading || locked || !now}
            aria-busy={loading}
          >
            {loading ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <Search aria-hidden />
            )}
            {loading ? "Consultando…" : "Consultar"}
          </Button>
        </div>

        {inputError ? (
          <p
            id="codigo-error"
            role="alert"
            className="mt-2 text-sm text-destructive"
          >
            {inputError}
          </p>
        ) : (
          <p
            id="codigo-ayuda"
            className="mt-2 text-xs text-muted-foreground"
          >
            Es el código que recibiste al confirmar tu cita.
            Las reservas se consultan desde el servidor de Pas Centro de Belleza.
          </p>
        )}

        {locked && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-3 rounded-xl bg-warning-soft p-4 text-sm"
          >
            <Lock
              className="mt-0.5 size-4 shrink-0 text-warning"
              aria-hidden
            />
            <p>
              <strong className="text-warning">
                Consultas bloqueadas temporalmente.
              </strong>{" "}
              Se registraron cinco intentos fallidos consecutivos.
              Tiempo restante:{" "}
              <span className="font-mono font-semibold">
                {formatRemaining(lockRemaining)}
              </span>{" "}
              (min:seg).
            </p>
          </div>
        )}
      </form>

      {message && (
        <div
          role={message.tone === "error" ? "alert" : "status"}
          className={cn(
            "flex items-start gap-3 rounded-2xl px-5 py-4 text-sm",
            message.tone === "error" &&
              "bg-destructive-soft text-destructive",
            message.tone === "success" &&
              "bg-success-soft text-success",
            message.tone === "info" &&
              "bg-accent/70 text-accent-foreground"
          )}
        >
          {message.tone === "success" ? (
            <CheckCircle2
              className="mt-0.5 size-4 shrink-0"
              aria-hidden
            />
          ) : message.tone === "error" ? (
            <ShieldAlert
              className="mt-0.5 size-4 shrink-0"
              aria-hidden
            />
          ) : (
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          )}

          <p>{message.text}</p>
        </div>
      )}

      {reservation && (
        <article
          aria-labelledby="reserva-titulo"
          className="animate-fade-up rounded-3xl border border-border bg-card p-6 shadow-lift sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Reserva</p>
              <h2
                id="reserva-titulo"
                className="mt-1 font-mono text-2xl font-semibold tracking-widest"
              >
                {reservation.code}
              </h2>
            </div>

            <StatusBadge status={reservation.status} />
          </div>

          <dl className="mt-6 divide-y divide-border">
            {(
              [
                ["Servicio", service?.name ?? reservation.serviceId],
                ["Profesional", stylist?.name ?? reservation.stylistId],
                ["Fecha", formatDateLong(reservation.date)],
                [
                  "Hora",
                  formatRange(
                    reservation.startHour,
                    reservation.endHour
                  ),
                ],
                [
                  "Duración",
                  service ? formatDuration(service.duration) : "—",
                ],
                [
                  "Estado",
                  reservation.status === "confirmada"
                    ? "Confirmada"
                    : "Cancelada",
                ],
              ] as const
            ).map(([k, v]) => (
              <div
                key={k}
                className="flex justify-between gap-4 py-2.5 text-sm"
              >
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6">
            {reservation.status === "cancelada" ? (
              <p className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                Esta cita fue cancelada. No es posible cancelarla de nuevo.
              </p>
            ) : cancellable ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="lg"
                    disabled={cancelling}
                    className="border-destructive/40 text-destructive hover:bg-destructive-soft hover:text-destructive"
                  >
                    Cancelar cita
                  </Button>
                </AlertDialogTrigger>

                <AlertDialogContent className="rounded-2xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-display text-2xl">
                      ¿Quieres cancelar esta cita?
                    </AlertDialogTitle>

                    <AlertDialogDescription>
                      {service?.name} con {stylist?.name},{" "}
                      {formatDateLong(reservation.date).toLowerCase()} de{" "}
                      {formatRange(
                        reservation.startHour,
                        reservation.endHour
                      )}.
                      Esta acción no se puede deshacer.
                    </AlertDialogDescription>
                  </AlertDialogHeader>

                  <AlertDialogFooter>
                    <AlertDialogCancel className="rounded-full">
                      Volver sin cambios
                    </AlertDialogCancel>

                    <AlertDialogAction
                      disabled={cancelling}
                      onClick={confirmCancel}
                      className={cn(
                        buttonVariants({ variant: "destructive" })
                      )}
                    >
                      Sí, cancelar cita
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : (
              <div className="space-y-3">
                <Button variant="outline" size="lg" disabled>
                  Cancelar cita
                </Button>

                <p className="rounded-xl bg-warning-soft px-4 py-3 text-sm">
                  Faltan menos de dos horas para el inicio de esta cita
                  (o ya pasó), por lo que no puede cancelarse en línea.
                  Comunícate con la recepción de la peluquería.
                </p>
              </div>
            )}
          </div>
        </article>
      )}
    </div>
  );
}
