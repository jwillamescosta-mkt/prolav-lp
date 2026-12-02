// Aviso de cookies (LGPD). "Recusar" tem o mesmo destaque que "Aceitar".
// Sem escolha, nada de medição ou anúncio carrega.
import { useEffect, useState } from "react";
import {
  CONSENT_REOPEN_EVENT,
  getConsent,
  loadTrackers,
  setConsent,
} from "@/lib/consent";

export function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const current = getConsent();
    if (current === "granted") loadTrackers();
    if (current === null) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(CONSENT_REOPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_REOPEN_EVENT, reopen);
  }, []);

  if (!open) return null;

  const choose = (choice: "granted" | "denied") => {
    setConsent(choice);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Aviso de cookies"
      className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-xl rounded-xl border border-input bg-background p-4 text-sm text-foreground shadow-lg sm:bottom-4"
    >
      <p>
        Usamos cookies para medir os acessos e a eficácia dos nossos anúncios (Meta e Google). Eles só
        são ativados se você aceitar. Saiba mais na{" "}
        <a href="/privacidade" className="underline underline-offset-4">
          Política de Privacidade
        </a>
        .
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => choose("granted")}
          className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Aceitar
        </button>
        <button
          type="button"
          onClick={() => choose("denied")}
          className="inline-flex items-center justify-center rounded-md border border-input px-4 py-2 text-sm font-medium text-foreground hover:bg-accent"
        >
          Recusar
        </button>
      </div>
    </div>
  );
}
