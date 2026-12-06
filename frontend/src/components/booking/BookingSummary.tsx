import type { ReactNode } from "react";
import { formatDateLong, formatDuration, formatRange, getService, getStylist, serviceHours } from "@/lib/booking";
import type { Draft } from "@/lib/booking-draft";

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm font-medium text-foreground">{value}</dd>
    </div>
  );
}

const Empty = () => <span className="font-normal text-muted-foreground/70">Sin elegir</span>;

/** HU-02-CA-04 / HU-05-CA-05: resumen vigente de la cita. */
export function BookingSummary({ draft, name }: { draft: Draft; name?: string }) {
  const service = getService(draft.serviceId);
  const stylist = getStylist(draft.stylistId);
  return (
    <dl className="divide-y divide-border">
      {name !== undefined && <Row label="Nombre" value={name.trim() || <Empty />} />}
      <Row label="Servicio" value={service?.name ?? <Empty />} />
      <Row label="Profesional" value={stylist?.name ?? <Empty />} />
      <Row label="Duración" value={service ? formatDuration(service.duration) : <Empty />} />
      <Row label="Fecha" value={draft.date ? formatDateLong(draft.date) : <Empty />} />
      <Row
        label="Horario"
        value={
          service && draft.startHour !== null ? (
            formatRange(draft.startHour, draft.startHour + serviceHours(service))
          ) : (
            <Empty />
          )
        }
      />
    </dl>
  );
}
