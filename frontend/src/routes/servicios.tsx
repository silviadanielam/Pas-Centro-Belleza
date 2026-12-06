import { Link, createFileRoute } from "@tanstack/react-router";
import { Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/site/SafeImage";
import { SERVICES, formatDuration } from "@/lib/booking";
import { SERVICE_IMAGES } from "@/lib/service-images";

export const Route = createFileRoute("/servicios")({
  head: () => ({
    meta: [
      { title: "Servicios · Pas Centro de Belleza" },
      {
        name: "description",
        content: "Corte, retoque de raíces, tinte completo y mechas o balayage, con su duración estimada.",
      },
      { property: "og:title", content: "Servicios · Pas Centro de Belleza" },
      {
        property: "og:description",
        content: "Corte, retoque de raíces, tinte completo y mechas o balayage, con su duración estimada.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ServiciosPage,
});

function ServiciosPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-16 sm:px-8">
      <header className="max-w-2xl">
        <p className="eyebrow">Servicios</p>
        <h1 className="mt-3 text-5xl font-semibold sm:text-6xl">Nuestros servicios</h1>
        <p className="mt-4 text-muted-foreground">
          Cada servicio tiene una duración estimada fija, que es la que se reserva en la agenda del profesional.
        </p>
      </header>

      {/* HU-01-CA-01 / HU-01-CA-02 */}
      <ul className="mt-12 grid gap-6 sm:grid-cols-2">
        {SERVICES.map((s) => {
          const img = SERVICE_IMAGES[s.id];
          return (
            <li key={s.id} className="group overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-shadow hover:shadow-lift">
              <div className="aspect-[4/3] overflow-hidden">
                <SafeImage
                  src={img.src}
                  alt={img.alt}
                  width={928}
                  height={720}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="text-2xl font-semibold">{s.name}</h2>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
                    <Clock className="size-3.5" aria-hidden /> {formatDuration(s.duration)}
                  </span>
                </div>
                <p className="mt-2 text-muted-foreground">{s.description}</p>
              </div>
            </li>
          );
        })}
      </ul>

      {/* HU-01-CA-03: informativo, no reservable */}
      <aside aria-labelledby="especiales-titulo" className="mt-10 flex flex-col gap-4 rounded-3xl border border-rose/40 bg-accent/40 p-6 sm:flex-row sm:items-start sm:p-8">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-card text-accent-foreground">
          <Sparkles className="size-5" aria-hidden />
        </span>
        <div>
          <h2 id="especiales-titulo" className="text-2xl font-semibold">
            Servicios especiales y cambios personalizados
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-accent-foreground">
            Los procedimientos distintos a los cuatro servicios anteriores, o los cambios de imagen personalizados,
            requieren una valoración previa. Para estos casos, comunícate directamente con la peluquería; no se agendan
            en línea.
          </p>
        </div>
      </aside>

      {/* HU-01-CA-04 */}
      <div className="mt-12 flex justify-center">
        <Button asChild size="xl">
          <Link to="/agendar-cita">Agendar cita</Link>
        </Button>
      </div>
    </div>
  );
}
