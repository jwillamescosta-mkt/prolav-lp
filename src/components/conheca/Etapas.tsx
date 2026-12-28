// O serviço em etapas. No celular, como nos stories: toque na direita avança, na esquerda volta.
// No computador, a lista ao lado do vídeo mostra todas as etapas. Passa sozinho uma vez.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { currentBudget } from "@/lib/videoCoordinator";
import type { ConteudoCaso } from "@/data/conheca";
import { ClipeVideo } from "./ClipeVideo";

type Props = { servico: ConteudoCaso["servico"]; children: ReactNode };

export function Etapas({ servico, children }: Props) {
  const { etapas, titulo, nota } = servico;
  const [i, setI] = useState(0);
  const [parado, setParado] = useState(false);
  const [aVista, setAVista] = useState(false);
  const quadro = useRef<HTMLDivElement>(null);
  const ultima = etapas.length - 1;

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
  const traco = (k: number) => (
    <i key={k} data-estado={k < i ? "foi" : k === i ? "agora" : undefined}>
      <b
        style={{ animationPlayState: parado || !aVista ? "paused" : "running" }}
        onAnimationEnd={() => k === i && vai(i + 1)}
      />
    </i>
  );

  return (
    <>
      <header className="cnh-cabeca">
        <h2 tabIndex={-1}>{titulo}</h2>
        {children}
      </header>
      <div className="cnh-filme cnh-midia" ref={quadro}>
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
          {etapas.map((_, k) => traco(k))}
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
        />
        <button
          type="button"
          className="cnh-pausa"
          aria-label={parado ? "Tocar o vídeo" : "Pausar o vídeo"}
          onClick={() => setParado(!parado)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={parado ? "M8 5v14l11-7z" : "M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"} />
          </svg>
        </button>
      </div>
      <p className="cnh-frase" key={i} aria-live="polite">
        {etapas[i]!.texto}
      </p>
      <ol className="cnh-lista">
        {etapas.map((e, k) => (
          <li key={k}>
            <button
              type="button"
              aria-current={k === i ? "step" : undefined}
              onClick={() => vai(k)}
            >
              {e.texto}
            </button>
            {traco(k)}
          </li>
        ))}
      </ol>
      <p className="cnh-miudo">{nota}</p>
    </>
  );
}
