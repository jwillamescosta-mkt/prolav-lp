// Vídeo da página /conheca. A capa vem no HTML; o vídeo só baixa quando chega perto da tela.
// Quem toca e quem espera é decidido pelo coordenador único de vídeos do site.
import { useEffect, useRef, useState } from "react";
import { registerVideo, type VideoHandle } from "@/lib/videoCoordinator";
import type { Clipe } from "@/data/conheca";

type Props = {
  clipe: Clipe;
  alt: string;
  /** false: fica só a capa e nada toca (etapa que não está à vista). */
  ativo?: boolean;
  /** Pode começar a baixar (etapa atual e a seguinte). */
  carregar?: boolean;
  parado?: boolean;
  /** Primeira imagem da página: carrega com prioridade, e o vídeo espera a página terminar. */
  principal?: boolean;
};

export function ClipeVideo({
  clipe,
  alt,
  ativo = true,
  carregar = true,
  parado = false,
  principal = false,
}: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const controle = useRef<VideoHandle | null>(null);
  const [perto, setPerto] = useState(false);
  const [livre, setLivre] = useState(!principal);
  const [tocando, setTocando] = useState(false);
  const comFonte = perto && livre && carregar;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = true; // o React não escreve o atributo no HTML do servidor
    const h = registerVideo(el, { onNear: () => setPerto(true) });
    controle.current = h;
    return () => {
      h.unregister();
      controle.current = null;
    };
  }, []);

  useEffect(() => {
    if (!principal) return;
    const solta = () => window.setTimeout(() => setLivre(true), 300);
    if (document.readyState === "complete") {
      const id = solta();
      return () => clearTimeout(id);
    }
    window.addEventListener("load", solta, { once: true });
    return () => window.removeEventListener("load", solta);
  }, [principal]);

  useEffect(() => controle.current?.setEnabled(ativo), [ativo]);

  const estava = useRef(false);
  useEffect(() => {
    if (!ativo) return;
    if (parado) controle.current?.setUserPaused(true);
    else if (estava.current) controle.current?.setUserPaused(false);
    estava.current = parado;
  }, [parado, ativo, comFonte]);

  useEffect(() => {
    if (comFonte) controle.current?.refresh();
  }, [comFonte]);

  return (
    <div className="cnh-clipe" data-ativo={ativo || undefined} aria-hidden={!ativo || undefined}>
      <img
        src={carregar || principal ? clipe.capa : undefined}
        alt={alt}
        decoding="async"
        fetchPriority={principal ? "high" : undefined}
      />
      <video
        ref={ref}
        src={comFonte ? clipe.video : undefined}
        muted
        loop
        playsInline
        preload="auto"
        tabIndex={-1}
        aria-hidden="true"
        data-tocando={tocando || undefined}
        onPlaying={() => setTocando(true)}
        onEmptied={() => setTocando(false)}
      />
    </div>
  );
}
