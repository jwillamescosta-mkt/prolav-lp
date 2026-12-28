// O serviço em etapas, no formato que todo mundo já conhece dos stories:
// barrinhas em cima, toque na direita avança, na esquerda volta. Passa sozinho uma vez.
import { useEffect, useRef, useState } from "react";
import { currentBudget } from "@/lib/videoCoordinator";
import type { ConteudoCaso } from "@/data/conheca";
import { ClipeVideo } from "./ClipeVideo";

export function Etapas({ servico }: { servico: ConteudoCaso["servico"] }) {
  const { etapas, titulo, nota } = servico;
  const [i, setI] = useState(0);
  const [parado, setParado] = useState(false);
  const [aVista, setAVista] = useState(false);
  const quadro = useRef<HTMLDivElement>(null);
  const ultima = etapas.length - 1;
  const atual = etapas[i]!;

  useEffect(() => {
    // Economia de dados ou movimento reduzido: começa parado, a pessoa decide
    if (currentBudget() === 0) setParado(true);
    const el = quadro.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setAVista(Boolean(e?.isIntersecting)), {
      threshold: 0.5,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const vai = (n: number) => setI(Math.max(0, Math.min(ultima, n)));

  return (
    <>
      <div className="cnh-meio cnh-filme" ref={quadro}>
        {etapas.map((e, k) =>
          "clipe" in e ? (
            <ClipeVideo
              key={k}
              clipe={e.clipe}
              alt={e.alt}
              ativo={k === i}
              carregar={k <= i + 1}
              parado={parado}
            />
          ) : (
            <div
              key={k}
              className="cnh-clipe cnh-par"
              data-ativo={k === i || undefined}
              aria-hidden={k !== i || undefined}
            >
              {([e.antes, e.depois] as const).map((src, n) => (
                <figure key={src}>
                  <img
                    src={k <= i + 1 ? src : undefined}
                    alt={`${e.alt} ${n ? "depois" : "antes"} do serviço`}
                    decoding="async"
                  />
                  <figcaption>{n ? "Depois" : "Antes"}</figcaption>
                </figure>
              ))}
            </div>
          ),
        )}
        <div className="cnh-tracos" aria-hidden="true">
          {etapas.map((_, k) => (
            <i key={k} data-estado={k < i ? "foi" : k === i ? "agora" : undefined}>
              <b
                style={{ animationPlayState: parado || !aVista ? "paused" : "running" }}
                onAnimationEnd={() => k === i && vai(i + 1)}
              />
            </i>
          ))}
        </div>
        <button
          type="button"
          className="cnh-toque cnh-volta"
          aria-label="Etapa anterior"
          disabled={i === 0}
          onClick={() => vai(i - 1)}
        />
        <button
          type="button"
          className="cnh-toque cnh-segue"
          aria-label="Próxima etapa"
          disabled={i === ultima}
          onClick={() => vai(i + 1)}
        >
          {i < ultima && <Seta />}
        </button>
        <button
          type="button"
          className="cnh-pausa"
          aria-label={parado ? "Tocar o vídeo" : "Pausar o vídeo"}
          onClick={() => setParado(!parado)}
        >
          {parado ? "Tocar" : "Pausar"}
        </button>
      </div>
      <div className="cnh-texto">
        <h2 tabIndex={-1}>{titulo}</h2>
        <p className="cnh-frase" key={i} aria-live="polite">
          {atual.texto}
        </p>
        <p className="cnh-miudo">{nota}</p>
      </div>
    </>
  );
}

const Seta = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m9 5 7 7-7 7" />
  </svg>
);
