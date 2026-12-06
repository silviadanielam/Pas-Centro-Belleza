import { createFileRoute } from "@tanstack/react-router";
import { LookupPanel } from "@/components/booking/LookupPanel";

export const Route = createFileRoute("/mi-reserva")({
  head: () => ({
    meta: [
      { title: "Mi reserva · Pas Centro de Belleza" },
      { name: "description", content: "Consulta o cancela tu cita con tu código de reserva." },
      { property: "og:title", content: "Mi reserva · Pas Centro de Belleza" },
      { property: "og:description", content: "Consulta o cancela tu cita con tu código de reserva." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MiReservaPage,
});

function MiReservaPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-14 sm:px-8">
      <header className="mx-auto mb-10 max-w-2xl text-center">
        <p className="eyebrow">Mi reserva</p>
        <h1 className="mt-3 text-5xl font-semibold sm:text-6xl">Consulta tu cita</h1>
        <p className="mt-4 text-muted-foreground">
          Ingresa el código que recibiste al confirmar para ver los detalles y el estado de tu cita.
        </p>
      </header>
      <LookupPanel />
    </div>
  );
}
