// "Passe o dedo": duas fotos reais do MESMO móvel, uma em cima da outra. O dedo revela a de depois.
// O arraste é na horizontal; na vertical a página rola normalmente (touch-action: pan-y no CSS).
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { Foto } from "@/data/conheca";

const GRADE = 12;
/** Parte da foto que a pessoa precisa limpar para o resto se completar sozinho. */
const BASTA = 0.55;

export function Dedo({ foto, aoLimpar }: { foto: Foto; aoLimpar: () => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const pino = useRef<HTMLSpanElement>(null);
  const r = useRef({
    mascara: null as HTMLCanvasElement | null,
    depois: null as HTMLImageElement | null,
    ultimo: null as [number, number] | null,
    feitas: new Set<number>(),
    quadro: 0,
    espera: 0,
    tocou: false,
    pronto: false,
  });
  const [limpo, setLimpo] = useState(false);
  const [x, y] = foto.foco;

  const pinta = useCallback(() => {
    const { mascara, depois } = r.current;
    const el = tela.current;
    const c = el?.getContext("2d");
    if (!el || !c || !mascara || !depois) return;
    const { width: w, height: h } = el;
    // Mesmo enquadramento do object-fit: cover da foto de baixo
    const e = Math.max(w / depois.naturalWidth, h / depois.naturalHeight);
    const lw = depois.naturalWidth * e;
    const lh = depois.naturalHeight * e;
    c.globalCompositeOperation = "copy";
    c.drawImage(mascara, 0, 0);
    c.globalCompositeOperation = "source-in";
    c.drawImage(depois, (w - lw) * x, (h - lh) * y, lw, lh);
  }, [x, y]);

  const carimba = useCallback((px: number, py: number, raio: number) => {
    const c = r.current.mascara?.getContext("2d");
    if (!c) return;
    const g = c.createRadialGradient(px, py, raio * 0.6, px, py, raio);
    g.addColorStop(0, "#000");
    g.addColorStop(1, "#0000");
    c.fillStyle = g;
    c.fillRect(px - raio, py - raio, raio * 2, raio * 2);
  }, []);

  /** Passa o dedo até (fx, fy), em fração da foto. */
  const passa = useCallback(
    (fx: number, fy: number) => {
      const el = tela.current;
      if (!el || !r.current.mascara) return;
      const { width: w, height: h } = el;
      const raio = Math.min(w, h) * 0.17;
      const [ax, ay] = r.current.ultimo ?? [fx, fy];
      const n = Math.ceil(Math.hypot((fx - ax) * w, (fy - ay) * h) / (raio / 5)) || 1;
      for (let i = 1; i <= n; i++)
        carimba((ax + ((fx - ax) * i) / n) * w, (ay + ((fy - ay) * i) / n) * h, raio);
      r.current.ultimo = [fx, fy];
      for (let k = 0; k < GRADE * GRADE; k++) {
        const cx = (((k % GRADE) + 0.5) / GRADE) * w;
        const cy = ((Math.floor(k / GRADE) + 0.5) / GRADE) * h;
        if (Math.hypot(cx - fx * w, cy - fy * h) < raio) r.current.feitas.add(k);
      }
      if (pino.current) {
        pino.current.style.left = `${fx * 100}%`;
        pino.current.style.top = `${fy * 100}%`;
      }
      pinta();
    },
    [carimba, pinta],
  );

  const completa = useCallback(
    (naHora = false) => {
      const el = tela.current;
      if (!el || !r.current.mascara) return;
      cancelAnimationFrame(r.current.quadro);
      clearTimeout(r.current.espera);
      r.current.tocou = true;
      setLimpo(true);
      const { width: w, height: h } = el;
      const [fx, fy] = r.current.ultimo ?? [0.5, 0.5];
      const t0 = performance.now();
      const anda = (t: number) => {
        const v = naHora ? 1 : Math.min(1, (t - t0) / 550);
        carimba(fx * w, fy * h, Math.hypot(w, h) * (0.15 + v * 1.7));
        pinta();
        if (v < 1) r.current.quadro = requestAnimationFrame(anda);
      };
      anda(t0);
    },
    [carimba, pinta],
  );

  const suja = () => {
    const m = r.current.mascara;
    cancelAnimationFrame(r.current.quadro);
    m?.getContext("2d")?.clearRect(0, 0, m.width, m.height);
    r.current.feitas.clear();
    r.current.ultimo = null;
    setLimpo(false);
    pinta();
  };

  useEffect(() => {
    const el = tela.current;
    const cx = caixa.current;
    if (!el || !cx) return;
    const s = r.current;
    const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const img = new Image();
    let vivo = true;
    img.src = foto.depois;
    const mede = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(cx.clientWidth * d);
      const h = Math.round(cx.clientHeight * d);
      if (!w || !h || (el.width === w && el.height === h)) return;
      const velha = s.mascara;
      const nova = document.createElement("canvas");
      nova.width = el.width = w;
      nova.height = el.height = h;
      if (velha) nova.getContext("2d")?.drawImage(velha, 0, 0, w, h);
      s.mascara = nova;
      pinta();
    };
    // Demonstração: uma passada sozinha, para ninguém precisar adivinhar que a foto responde
    const mostra = () => {
      if (s.tocou) return;
      const [ax, ay, bx, by] = foto.passada;
      const t0 = performance.now();
      const anda = (t: number) => {
        if (s.tocou) return;
        const v = calmo ? 1 : Math.min(1, (t - t0) / 1300);
        const k = v * v * (3 - 2 * v);
        if (calmo) passa(ax, ay);
        passa(ax + (bx - ax) * k, ay + (by - ay) * k);
        if (v < 1) s.quadro = requestAnimationFrame(anda);
        else s.ultimo = null;
      };
      s.quadro = requestAnimationFrame(anda);
    };
    img
      .decode()
      .then(() => {
        if (!vivo) return;
        s.depois = img;
        s.pronto = true;
        mede();
        s.espera = window.setTimeout(mostra, calmo ? 0 : 600);
      })
      .catch(() => undefined);
    const ro = new ResizeObserver(mede);
    ro.observe(cx);
    return () => {
      vivo = false;
      ro.disconnect();
      cancelAnimationFrame(s.quadro);
      clearTimeout(s.espera);
    };
  }, [foto, passa, pinta]);

  const move = (e: PointerEvent, comeca = false) => {
    const s = r.current;
    if (limpo || !s.pronto || !caixa.current) return;
    if (e.pointerType !== "mouse" && !comeca && !s.ultimo) return;
    if (!s.tocou) {
      s.tocou = true;
      cancelAnimationFrame(s.quadro);
      clearTimeout(s.espera);
      s.ultimo = null;
    }
    const b = caixa.current.getBoundingClientRect();
    passa((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height);
    if (s.feitas.size >= GRADE * GRADE * BASTA) {
      completa();
      aoLimpar();
    }
  };
  const solta = () => {
    r.current.ultimo = null;
  };

  return (
    <figure className="cnh-foto">
      <div
        ref={caixa}
        className="cnh-dedo"
        data-limpo={limpo || undefined}
        onPointerDown={(e) => {
          r.current.ultimo = null;
          move(e, true);
        }}
        onPointerMove={(e) => move(e)}
        onPointerUp={solta}
        onPointerCancel={solta}
        onPointerLeave={solta}
      >
        <img
          src={foto.antes}
          alt={foto.alt}
          fetchPriority="high"
          draggable={false}
          style={{ objectPosition: `${x * 100}% ${y * 100}%` }}
        />
        <canvas ref={tela} aria-hidden="true" />
        <span ref={pino} className="cnh-pino" aria-hidden="true">
          <svg viewBox="0 0 40 24">
            <path d="m13 6-6 6 6 6M27 6l6 6-6 6" />
          </svg>
        </span>
      </div>
      <figcaption>
        <span aria-live="polite">{limpo ? foto.legendaDepois : foto.legenda}</span>
        <button type="button" onClick={() => (limpo ? suja() : (completa(), aoLimpar()))}>
          {limpo ? "Ver antes" : "Ver depois"}
        </button>
      </figcaption>
    </figure>
  );
}
