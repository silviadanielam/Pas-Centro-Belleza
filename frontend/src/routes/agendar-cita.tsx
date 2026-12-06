import { createFileRoute } from "@tanstack/react-router";
import { BookingFlow } from "@/components/booking/BookingFlow";

export const Route = createFileRoute("/agendar-cita")({
  head: () => ({
    meta: [
      { title: "Agendar cita · Pas Centro de Belleza" },
      {
        name: "description",
        content: "Elige servicio, profesional, fecha y horario, y confirma tu cita en Pas Centro de Belleza.",
      },
      { property: "og:title", content: "Agendar cita · Pas Centro de Belleza" },
      { property: "og:description", content: "Reserva tu cita en tres pasos y recibe tu código al instante." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AgendarPage,
});

function AgendarPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-14 sm:px-8">
      <header className="mb-10 max-w-2xl">
        <p className="eyebrow">Agendar cita</p>
        <h1 className="mt-3 text-5xl font-semibold sm:text-6xl">Reserva tu cita</h1>
      </header>
      <BookingFlow />
    </div>
  );
}
