import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";
import { Scissors } from "lucide-react";
import { cn } from "@/lib/utils";

/** Imagen que, si no carga, muestra un fondo cuidado en lugar de un ícono roto. */
export function SafeImage({ className, alt, onError, ...rest }: ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    return (
      <div role="img" aria-label={alt} className={cn("bg-placeholder flex items-center justify-center", className)}>
        <Scissors className="size-10 text-accent-foreground/50" aria-hidden />
      </div>
    );
  }

  return (
    <img
      ref={ref}
      alt={alt}
      className={className}
      onError={(e) => {
        setFailed(true);
        onError?.(e);
      }}
      {...rest}
    />
  );
}
