import { Clock, MapPin, MessageCircleHeart } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-secondary/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-3">
        <div>
          <p className="font-display text-3xl font-semibold">Pas</p>
          <p className="eyebrow mt-1">Centro de Belleza</p>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4 text-taupe" aria-hidden /> Sogamoso, Boyacá
          </p>
        </div>
        <div>
          <h2 className="flex items-center gap-2 font-sans text-sm font-semibold tracking-wide text-foreground">
            <Clock className="size-4 text-taupe" aria-hidden /> Horario
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Lunes a sábado: 8:00 a. m. a 12:00 m. y 2:00 p. m. a 6:00 p. m.
            <br />
            Domingos: cerrado
          </p>
        </div>
        <div>
          <h2 className="flex items-center gap-2 font-sans text-sm font-semibold tracking-wide text-foreground">
            <MessageCircleHeart className="size-4 text-taupe" aria-hidden /> Consultas
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Para consultas, servicios especiales o una valoración previa, acércate directamente a la
            peluquería y con gusto te atenderemos de forma presencial.
          </p>
        </div>
      </div>
      <div className="border-t border-border/80">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-muted-foreground sm:px-8">
          © Pas Centro de Belleza
        </p>
      </div>
    </footer>
  );
}
