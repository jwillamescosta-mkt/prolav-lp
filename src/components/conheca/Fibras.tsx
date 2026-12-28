// Cena das fibras: a seção prende na tela e a rolagem conduz a animação.
// Com movimento reduzido nada prende nem anda: um quadro parado e todas as frases à vista.
import { useEffect, useRef, useState } from "react";
import { desenhaFibras, type Cena } from "@/lib/fibras";
import { cenaDaRolagem, type Caso } from "@/lib/conheca";
import type { ConteudoCaso } from "@/data/conheca";

/** Acima disto o desenho pesa sem ficar mais nítido. */
const PIXELS_MAX = 3_000_000;

export function Fibras({ caso, fibra }: { caso: Caso; fibra: ConteudoCaso["fibra"] }) {
  const secao = useRef<HTMLElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const [frase, setFrase] = useState(0);

  useEffect(() => {
    const s = secao.current;
    const pal = palco.current;
    const el = tela.current;
    const c = el?.getContext("2d");
    if (!s || !pal || !el || !c) return;
    const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let quadro = 0;
    let atual = 0;
    let perto = false;

    const pinta = (t: number) => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const d = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(PIXELS_MAX / (w * h)));
      if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) {
        el.width = Math.round(w * d);
        el.height = Math.round(h * d);
      }
      c.setTransform(d, 0, 0, d, 0, 0);
      const cena = cenaDaRolagem(caso, t);
      desenhaFibras(c, w, h, { caso, ...cena } satisfies Cena);
      setFrase(cena.frase);
    };
    const mede = () => {
      const r = s.getBoundingClientRect();
      const topo = window.innerHeight - pal.clientHeight;
      const curso = Math.max(1, r.height - pal.clientHeight);
      // Entra como um cartão da grade e abre até a tela toda
      const falta = Math.min(1, Math.max(0, (r.top - topo) / (pal.clientHeight * 0.7)));
      pal.style.setProperty("--fecha", falta.toFixed(3));
      return Math.min(1, Math.max(0, (topo - r.top) / curso));
    };
    // Segue a rolagem com um leve atraso, para a roda do mouse não dar trancos
    const anda = () => {
      quadro = 0;
      const alvo = mede();
      const passo = alvo - atual;
      atual = Math.abs(passo) < 0.002 ? alvo : atual + passo * 0.16;
      pinta(atual);
      if (atual !== alvo) quadro = requestAnimationFrame(anda);
    };
    const pede = () => {
      if (perto) quadro ||= requestAnimationFrame(anda);
    };

    if (calmo) {
      const fixo = () => pinta(caso === "protecao" ? 1 : 0.55);
      const ro = new ResizeObserver(fixo);
      ro.observe(el);
      return () => ro.disconnect();
    }
    const io = new IntersectionObserver(
      ([e]) => {
        perto = Boolean(e?.isIntersecting);
        pede();
      },
      { rootMargin: "20% 0px" },
    );
    io.observe(s);
    const ro = new ResizeObserver(() => pinta(atual));
    ro.observe(el);
    window.addEventListener("scroll", pede, { passive: true });
    return () => {
      cancelAnimationFrame(quadro);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", pede);
    };
  }, [caso]);

  return (
    <section className="cnh-cena" id="tecido" ref={secao}>
      <div className="cnh-palco" ref={palco}>
        <h2>{fibra.titulo}</h2>
        <div className="cnh-frases">
          {fibra.frases.map((f, k) => (
            <p key={f} data-ativa={k === frase || undefined}>
              {f}
            </p>
          ))}
        </div>
        <span className="cnh-selo">Ilustração</span>
        <canvas ref={tela} aria-hidden="true" />
      </div>
    </section>
  );
}
