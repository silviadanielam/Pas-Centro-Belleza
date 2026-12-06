import { useEffect, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  formatDateLong,
  formatDuration,
  formatRange,
  getService,
  getStylist,
} from "@/lib/booking";
import { useBooking, type BookingConfirmation } from "@/lib/booking-draft";
import { CopyCode } from "./CopyCode";
import { StatusBadge } from "./StatusBadge";

/** HU-06-CA-02 … HU-06-CA-06. */
export function BookingSuccess({ reservation }: { reservation: BookingConfirmation }) {
  const { resetDraft, setLookupCode } = useBooking();
  const navigate = useNavigate();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const service = getService(reservation.serviceId);
  const stylist = getStylist(reservation.stylistId);

  useEffect(() => headingRef.current?.focus(), []);

  const rows: [string, string][] = [
    ["Nombre", reservation.name],
    ["Servicio", service?.name ?? reservation.serviceId],
    ["Profesional", stylist?.name ?? reservation.stylistId],
    ["Fecha", formatDateLong(reservation.date)],
    ["Horario", formatRange(reservation.startHour, reservation.endHour)],
    ["Duración", service ? formatDuration(service.duration) : ""],
  ];

  return (
    <div className="mx-auto max-w-2xl animate-fade-up rounded-3xl border border-border bg-card p-6 shadow-lift sm:p-10">
      <div className="flex flex-col items-center text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-success-soft text-success">
          <CheckCircle2 className="size-7" aria-hidden />
        </span>
        <h2 ref={headingRef} tabIndex={-1} className="mt-4 text-4xl font-semibold outline-none">
          ¡Tu cita quedó registrada!
        </h2>
        <div className="mt-3">
          <StatusBadge status={reservation.status} />
        </div>
      </div>

      <div className="mt-8">
        <p className="eyebrow mb-2">Tu código de reserva</p>
        <CopyCode code={reservation.code} />
        <p className="rounded-xl bg-accent/60 px-4 py-3 text-sm text-accent-foreground">
          <strong>Conserva este código.</strong> Lo necesitarás para consultar o cancelar tu cita en «Mi reserva».
          En esta demostración no se envían correos ni mensajes: el código solo se muestra aquí.
        </p>
      </div>

      <dl className="mt-8 divide-y divide-border">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-2.5 text-sm">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="text-right font-medium">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button
          size="lg"
          onClick={() => {
            setLookupCode(reservation.code);
            navigate({ to: "/mi-reserva" });
          }}
        >
          Consultar en Mi reserva
        </Button>
        <Button size="lg" variant="outline" onClick={resetDraft}>
          Agendar otra cita
        </Button>
      </div>
    </div>
  );
}
