import { Link, createFileRoute } from "@tanstack/react-router";
import { CalendarHeart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/site/SafeImage";
import heroImage from "@/assets/hero-salon.jpg";
import { SERVICES, formatDuration } from "@/lib/booking";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pas Centro de Belleza · Peluquería en Sogamoso" },
      {
        name: "description",
        content: "Peluquería en Sogamoso, Boyacá. Consulta los servicios y agenda tu cita en línea en tres pasos.",
      },
      { property: "og:title", content: "Pas Centro de Belleza · Peluquería en Sogamoso" },
      { property: "og:description", content: "Consulta los servicios y agenda tu cita en línea en tres pasos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <SafeImage
          src={heroImage}
          alt="Interior del salón con sillas de estilismo y espejos redondos en tonos crema"
          width={1600}
          height={1008}
          fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="bg-hero-overlay absolute inset-0 -z-10" aria-hidden />
        <div className="mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-center px-5 py-24 sm:px-8">
          <p className="eyebrow animate-fade-up text-on-image/80">Sogamoso, Boyacá</p>
          <h1 className="mt-4 max-w-2xl animate-fade-up text-5xl leading-[1.02] font-semibold text-on-image sm:text-7xl">
            Pas Centro de Belleza
          </h1>
          <p className="mt-6 max-w-md animate-fade-up text-lg text-on-image/90">
            Te damos la bienvenida a un espacio pensado para cuidar tu cabello con calma. Reserva tu cita en pocos pasos.
          </p>
          <div className="mt-10 animate-fade-up">
            <Button asChild variant="hero" size="xl">
              <Link to="/agendar-cita">
                <CalendarHeart aria-hidden /> Agendar cita
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-24 sm:px-8" aria-labelledby="salon-titulo">
        <div className="grid gap-12 md:grid-cols-[1fr_1.1fr] md:items-start">
          <div>
            <p className="eyebrow">El salón</p>
            <h2 id="salon-titulo" className="mt-3 text-4xl font-semibold sm:text-5xl">
              Color, corte y cuidado, a tu ritmo
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
              En Pas Centro de Belleza atienden cinco estilistas de lunes a sábado. Elige el servicio y el profesional
              que prefieras, consulta los horarios libres y recibe tu código de reserva al instante.
            </p>
          </div>
          <ul className="divide-y divide-border rounded-3xl border border-border bg-card px-6 shadow-soft">
            {SERVICES.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-4 py-5">
                <span className="font-display text-xl font-semibold">{s.name}</span>
                <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                  {formatDuration(s.duration)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 flex flex-col items-center gap-5 rounded-3xl bg-accent/50 px-6 py-12 text-center">
          <h2 className="text-3xl font-semibold sm:text-4xl">¿Lista o listo para tu próxima cita?</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild size="xl">
              <Link to="/agendar-cita">Agendar cita</Link>
            </Button>
            <Button asChild size="xl" variant="outline">
              <Link to="/servicios">Ver servicios</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
