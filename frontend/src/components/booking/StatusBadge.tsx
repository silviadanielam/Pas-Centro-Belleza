import { CheckCircle2, XCircle } from "lucide-react";
import type { ReservationStatus } from "@/lib/booking";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: ReservationStatus }) {
  const confirmed = status === "confirmada";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
        confirmed ? "bg-success-soft text-success" : "bg-destructive-soft text-destructive",
      )}
    >
      {confirmed ? <CheckCircle2 className="size-3.5" aria-hidden /> : <XCircle className="size-3.5" aria-hidden />}
      {confirmed ? "Confirmada" : "Cancelada"}
    </span>
  );
}
