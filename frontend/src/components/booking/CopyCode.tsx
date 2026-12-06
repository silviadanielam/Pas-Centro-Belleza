import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

/** HU-06-CA-06: copiar el código, con alternativa seleccionable si el portapapeles falla. */
export function CopyCode({ code }: { code: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const inputRef = useRef<HTMLInputElement>(null);

  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("sin portapapeles");
      await navigator.clipboard.writeText(code);
      setState("copied");
      window.setTimeout(() => setState("idle"), 2500);
    } catch {
      setState("failed");
      window.setTimeout(() => inputRef.current?.select(), 0);
    }
  };

  return (
    <div>
      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        <input
          ref={inputRef}
          readOnly
          value={code}
          aria-label="Código de reserva"
          onFocus={(e) => e.target.select()}
          className="w-full rounded-xl border border-dashed border-rose bg-background px-4 py-3 text-center font-mono text-2xl font-semibold tracking-[0.18em] text-foreground sm:w-auto sm:flex-1"
        />
        <Button type="button" size="lg" variant={state === "copied" ? "soft" : "default"} onClick={copy}>
          {state === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
          {state === "copied" ? "¡Copiado!" : "Copiar código"}
        </Button>
      </div>
      <p className="mt-2 min-h-5 text-sm" role="status" aria-live="polite">
        {state === "failed" && (
          <span className="text-warning">
            No pudimos copiarlo automáticamente. El código quedó seleccionado: cópialo manualmente o anótalo.
          </span>
        )}
      </p>
    </div>
  );
}
