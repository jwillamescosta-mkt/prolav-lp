// Ilustração animada das fibras. Roda uma vez quando aparece; depois a pessoa controla:
// na limpeza, arrasta a máquina; na impermeabilização, compara com e sem proteção.
import { useCallback, useEffect, useRef, useState } from "react";
import { desenhaFibras } from "@/lib/fibras";
import type { Caso } from "@/lib/conheca";
import type { ConteudoCaso } from "@/data/conheca";

const DURACAO = { sujeira: 6500, mancha: 8000, protecao: 3400 } as const;

export function Fibras({ caso, fibra }: { caso: Caso; fibra: ConteudoCaso["fibra"] }) {
  const tela = useRef<HTMLCanvasElement>(null);
  const quadro = useRef(0);
  const espera = useRef(0);
  const cena = useRef({ caso, p: 0, protegido: false });
  const [p, setP] = useState(0);
  const [protegido, setProtegido] = useState(false);
  const protecao = caso === "protecao";

  const pinta = useCallback(() => {
    const el = tela.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) {
      el.width = Math.round(w * d);
      el.height = Math.round(h * d);
    }
    c.setTransform(d, 0, 0, d, 0, 0);
    desenhaFibras(c, w, h, cena.current);
  }, []);

  const poe = useCallback(
    (valor: number) => {
      cena.current.p = valor;
      setP(valor);
      pinta();
    },
    [pinta],
  );

  const para = useCallback(() => {
    cancelAnimationFrame(quadro.current);
    clearTimeout(espera.current);
  }, []);

  const roda = useCallback(
    (fim?: () => void) => {
      para();
      let antes = performance.now();
      let v = 0;
      const anda = (agora: number) => {
        // Quadro atrasado (aba escondida) não faz a animação pular
        v = Math.min(1, v + Math.min(50, agora - antes) / DURACAO[caso]);
        antes = agora;
        poe(v);
        if (v < 1) quadro.current = requestAnimationFrame(anda);
        else fim?.();
      };
      quadro.current = requestAnimationFrame(anda);
    },
    [caso, para, poe],
  );

  const muda = useCallback((sim: boolean) => {
    cena.current.protegido = sim;
    setProtegido(sim);
  }, []);

  useEffect(() => {
    const el = tela.current;
    if (!el) return;
    const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Movimento reduzido: quadro parado no meio, que já mostra a diferença
    poe(calmo ? (protecao ? 1 : 0.55) : 0);
    const ro = new ResizeObserver(pinta);
    ro.observe(el);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        if (calmo) return;
        roda(() => {
          if (!protecao) return;
          espera.current = window.setTimeout(() => {
            muda(true);
            roda();
          }, 1100);
        });
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      para();
    };
  }, [muda, para, pinta, poe, protecao, roda]);

  const compara = (sim: boolean) => {
    muda(sim);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      para();
      poe(1);
    } else roda();
  };

  const n = protecao ? (protegido ? 1 : 0) : p < 0.3 ? 0 : p < 0.72 ? 1 : 2;

  return (
    <>
      <div className="cnh-meio cnh-fibras">
        <canvas ref={tela} role="img" aria-label={`Ilustração: ${fibra.frases.join(" ")}`} />
        <span className="cnh-selo">Ilustração</span>
      </div>
      <div className="cnh-texto">
        <h2>{fibra.titulo}</h2>
        <p className="cnh-frase" key={n}>
          {fibra.frases[n]}
        </p>
        {protecao ? (
          <div className="cnh-troca" role="group" aria-label="Comparar o tecido">
            <button type="button" aria-pressed={!protegido} onClick={() => compara(false)}>
              Sem proteção
            </button>
            <button type="button" aria-pressed={protegido} onClick={() => compara(true)}>
              Com proteção
            </button>
          </div>
        ) : (
          <label className="cnh-arrasta">
            <span>Arraste para passar a máquina</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(p * 100)}
              aria-valuetext={fibra.frases[n]}
              onChange={(e) => {
                para();
                poe(Number(e.target.value) / 100);
              }}
            />
          </label>
        )}
      </div>
    </>
  );
}
