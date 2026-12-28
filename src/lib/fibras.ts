// Desenho próprio das fibras do tecido em corte (canvas 2D, sem biblioteca).
// Função pura do progresso: a mesma posição do controle dá sempre o mesmo quadro.
import type { Caso } from "./conheca";

type Ctx = CanvasRenderingContext2D;
type Cor = [number, number, number];

const LIMPA: Cor = [244, 238, 226];
const SUJA: Cor = [137, 121, 98];
const FUNDO_SUJO: Cor = [66, 52, 38];
const CAFE: Cor = [112, 58, 24];
const VERDE = "0,211,140";

const limite = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (a: number, b: number, v: number) => {
  const t = limite((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mistura = (a: Cor, b: Cor, t: number): Cor => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const rgb = (c: Cor, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
/** Aleatório fixo: mesmo índice, mesmo valor. */
const acaso = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export type Cena = { caso: Caso; p: number; protegido?: boolean };

export function desenhaFibras(c: Ctx, w: number, h: number, cena: Cena) {
  const { caso, p, protegido = false } = cena;
  const u = Math.min(w / 390, h / 400) * (w > h * 1.5 ? 1.15 : 1);
  const base = h * 0.86;
  const topo = h * 0.44;
  const alt = base - topo;
  const limpeza = caso !== "protecao";
  const centro = w * 0.5;
  const raioMancha = Math.min(w * 0.3, 210 * u);

  c.clearRect(0, 0, w, h);

  // Luz suave atrás das fibras
  const luz = c.createRadialGradient(centro, topo, 0, centro, topo, w * 0.7);
  luz.addColorStop(0, "rgba(0,136,255,.26)");
  luz.addColorStop(1, "rgba(0,136,255,0)");
  c.fillStyle = luz;
  c.fillRect(0, 0, w, h);

  // Bocal: na mancha, só entra depois que o produto agiu
  const passada = caso === "mancha" ? suave(0.42, 1, p) : p;
  const bx = limpeza ? -w * 0.3 + passada * w * 1.55 : -w;
  const solto = caso === "mancha" ? suave(0.08, 0.42, p) : 0;

  // Queda do líquido
  const cai = suave(0, 0.28, p);
  const entra = suave(0.28, 0.95, p);
  const noAlvo = (x: number) => 1 - suave(raioMancha * 0.55, raioMancha, Math.abs(x - centro));

  const tinta = (x: number): { cima: Cor; baixo: Cor } => {
    if (limpeza) {
      const limpo = 1 - suave(bx - 26 * u, bx + 14 * u, x);
      if (caso === "sujeira")
        return { cima: mistura(SUJA, LIMPA, limpo), baixo: mistura(FUNDO_SUJO, LIMPA, limpo) };
      const m = noAlvo(x) * (1 - limpo) * (1 - solto * 0.45);
      return { cima: mistura(LIMPA, CAFE, m * 0.9), baixo: mistura(LIMPA, CAFE, m) };
    }
    if (protegido) return { cima: LIMPA, baixo: LIMPA };
    const abre = raioMancha * (0.35 + 0.65 * entra);
    const m = (1 - suave(abre * 0.6, abre, Math.abs(x - centro))) * suave(0, 0.25, entra);
    return {
      cima: mistura(LIMPA, CAFE, m * 0.88),
      baixo: mistura(LIMPA, CAFE, m * suave(0.25, 0.8, entra)),
    };
  };

  // Espuma e tela de trás do tecido
  c.fillStyle = "#1b3f7d";
  c.fillRect(0, base, w, h - base);
  c.fillStyle = "rgba(255,255,255,.07)";
  for (let k = 0; k < w / (11 * u); k++) {
    const r = (3 + acaso(k) * 6) * u;
    c.beginPath();
    c.arc(k * 11 * u, base + (0.25 + acaso(k + 90) * 0.7) * (h - base), r, 0, 7);
    c.fill();
  }

  c.lineCap = "round";
  // Três fileiras: a de trás mais escura e fina, a da frente clara e grossa
  for (let f = 0; f < 3; f++) {
    const passo = (15 - f) * u;
    const grosso = (7 + f * 1.8) * u;
    const sombra = [0.5, 0.74, 1][f]!;
    const n = Math.ceil(w / passo) + 2;
    for (let k = -1; k < n; k++) {
      const s = k + f * 1000;
      const x = (k + acaso(s) * 0.45 + f * 0.33) * passo;
      const cresce = 0.86 + acaso(s + 7) * 0.2 + f * 0.02;
      const y = base - alt * cresce;
      // O ar do bocal levanta e puxa as fibras; o peso da gota afunda um pouco
      const puxa = limpeza ? Math.exp(-(((x - bx) / (46 * u)) ** 2)) : 0;
      const peso = !limpeza && protegido ? noAlvo(x) * suave(0.24, 0.34, p) * 7 * u : 0;
      const tomba = (acaso(s + 3) - 0.5) * 24 * u + puxa * (bx - x) * 0.45;
      const tx = x + tomba;
      const ty = y - puxa * 12 * u + peso;
      const t = tinta(x);
      const g = c.createLinearGradient(0, base, 0, y);
      const escuro = (v: Cor): Cor => mistura([14, 40, 88], v, sombra);
      g.addColorStop(0, rgb(escuro(t.baixo)));
      g.addColorStop(0.45, rgb(escuro(mistura(t.baixo, t.cima, 0.55))));
      g.addColorStop(1, rgb(escuro(t.cima)));

      const risca = () => {
        c.beginPath();
        c.moveTo(x, base + 4 * u);
        c.bezierCurveTo(x - tomba * 0.25, base - alt * 0.4, x + tomba * 0.2, y + alt * 0.3, tx, ty);
        c.stroke();
      };
      if (!limpeza && protegido) {
        c.strokeStyle = `rgba(${VERDE},${0.25 + 0.55 * sombra})`;
        c.lineWidth = grosso + 4.5 * u;
        risca();
      }
      c.strokeStyle = g;
      c.lineWidth = grosso;
      risca();
      // Fio de luz que dá volume à fibra
      c.save();
      c.translate(-grosso * 0.22, 0);
      c.strokeStyle = `rgba(255,255,255,${0.22 * sombra})`;
      c.lineWidth = grosso * 0.2;
      risca();
      c.restore();
    }
    if (f === 1 && limpeza) grumos(c, w, u, base, alt, topo, bx, cena, solto, centro, raioMancha);
  }
  if (limpeza) grumos(c, w, u, base, alt, topo, bx, cena, solto, centro, raioMancha, true);

  // Tela onde as fibras nascem
  c.fillStyle = "#e3dac6";
  for (let k = 0; k * 13 * u < w + 13 * u; k++) {
    c.beginPath();
    c.ellipse(k * 13 * u, base + 4 * u, 7.5 * u, 5 * u, 0, 0, 7);
    c.fill();
  }

  if (caso === "mancha") gotasDeProduto(c, u, h, topo, centro, raioMancha, p);
  if (limpeza) bocal(c, u, topo, bx);
  else liquido(c, u, topo, centro, raioMancha, cai, entra, protegido, p);
}

/** Sujeira presa no pé das fibras; perto do bocal, sobe e entra nele. */
function grumos(
  c: Ctx,
  w: number,
  u: number,
  base: number,
  alt: number,
  topo: number,
  bx: number,
  { caso }: Cena,
  solto: number,
  centro: number,
  raio: number,
  frente = false,
) {
  const n = Math.round((caso === "sujeira" ? w / (3.4 * u) : raio / (2.1 * u)) / 2);
  for (let k = 0; k < n; k++) {
    const s = k * 2 + (frente ? 1 : 0) + 5000;
    const a = acaso(s);
    const x0 = caso === "sujeira" ? a * w : centro + (a - 0.5) * raio * 1.7;
    const fundo = acaso(s + 0.5) ** 1.7;
    const y0 = base - (0.04 + fundo * 0.72) * alt - solto * 9 * u * acaso(s + 2);
    const t = suave(-34 * u, 30 * u, bx - x0 - (acaso(s + 4) - 0.5) * 26 * u);
    if (t >= 1) continue;
    const by = topo - 26 * u;
    const x = x0 + (bx - x0) * t * t;
    const y = y0 + (by - y0) * t;
    const r = (1.5 + acaso(s + 6) * 3.2) * u * (1 - t * 0.35);
    c.fillStyle =
      caso === "sujeira" ? (k % 3 ? "#33271b" : "#5b4732") : k % 3 ? "#5a2c10" : "#7d4320";
    c.beginPath();
    c.ellipse(x, y, r * 1.25, r, a * 6, 0, 7);
    c.fill();
  }
}

function gota(c: Ctx, x: number, y: number, r: number, cor: string) {
  c.fillStyle = cor;
  c.beginPath();
  c.moveTo(x, y - r * 1.9);
  c.bezierCurveTo(x + r * 0.5, y - r, x + r, y - r * 0.5, x + r, y);
  c.arc(x, y, r, 0, Math.PI);
  c.bezierCurveTo(x - r, y - r * 0.5, x - r * 0.5, y - r, x, y - r * 1.9);
  c.fill();
  c.fillStyle = "rgba(255,255,255,.65)";
  c.beginPath();
  c.arc(x - r * 0.35, y - r * 0.1, r * 0.22, 0, 7);
  c.fill();
}

function gotasDeProduto(
  c: Ctx,
  u: number,
  h: number,
  topo: number,
  centro: number,
  raio: number,
  p: number,
) {
  for (let k = 0; k < 9; k++) {
    const t = (p - k * 0.026) / 0.17;
    if (t <= 0 || t >= 1) continue;
    const x = centro + (acaso(k + 40) - 0.5) * raio * 1.2;
    gota(c, x, -20 * u + (topo + h * 0.12) * t * t, 8 * u * (1 - suave(0.86, 1, t)), "#2ea0ff");
  }
}

/** Bocal transparente da máquina, como o dos vídeos, com a água suja subindo por dentro. */
function bocal(c: Ctx, u: number, topo: number, x: number) {
  const y = topo - 4 * u;
  c.save();
  c.translate(x, y);
  // Água que a máquina solta na frente e puxa de volta
  c.strokeStyle = "rgba(46,160,255,.85)";
  c.lineWidth = 2.4 * u;
  for (let k = 0; k < 7; k++) {
    c.beginPath();
    c.moveTo((40 + k * 1.5) * u, -8 * u);
    c.lineTo((36 + k * 7) * u, (28 + (k % 3) * 14) * u);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(-34 * u, 0);
  c.lineTo(38 * u, 0);
  c.lineTo(28 * u, -88 * u);
  c.lineTo(52 * u, -240 * u);
  c.lineTo(20 * u, -240 * u);
  c.lineTo(-2 * u, -88 * u);
  c.closePath();
  const g = c.createLinearGradient(0, 0, 0, -200 * u);
  g.addColorStop(0, "rgba(120,100,76,.9)");
  g.addColorStop(0.45, "rgba(178,196,214,.72)");
  g.addColorStop(1, "rgba(206,222,238,.82)");
  c.fillStyle = g;
  c.fill();
  c.lineJoin = "round";
  c.lineWidth = 3 * u;
  c.strokeStyle = "rgba(255,255,255,.92)";
  c.stroke();
  c.lineWidth = 7 * u;
  c.beginPath();
  c.moveTo(-34 * u, 0);
  c.lineTo(38 * u, 0);
  c.stroke();
  c.restore();
}

function liquido(
  c: Ctx,
  u: number,
  topo: number,
  x: number,
  raio: number,
  cai: number,
  entra: number,
  protegido: boolean,
  p: number,
) {
  const chao = topo + 9 * u;
  if (cai < 1) {
    gota(c, x, -30 * u + (chao + 14 * u) * cai * cai, 25 * u, rgb(CAFE));
    return;
  }
  // Protegido: a gota achata no impacto e volta. Sem proteção: vai sumindo tecido adentro.
  const quica = protegido ? Math.exp(-entra * 9) * Math.cos(entra * 34) * 0.3 : 0;
  const some = protegido ? 1 : 1 - suave(0.02, 0.5, entra);
  if (some <= 0.02) return;
  const lx = (protegido ? 58 * u : raio * (0.3 + entra * 0.5)) * (1 + quica);
  const ly = 37 * u * (1 - quica) * some;
  const bolha = (bx: number, by: number, rx: number, ry: number) => {
    const g = c.createRadialGradient(
      bx - rx * 0.3,
      by - ry * 1.2,
      rx * 0.05,
      bx,
      by - ry * 0.6,
      rx,
    );
    g.addColorStop(0, "#c98549");
    g.addColorStop(0.5, "#8a4a1e");
    g.addColorStop(1, "#582a0e");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(bx - rx * 0.8, by);
    c.bezierCurveTo(bx - rx * 1.2, by - ry * 0.7, bx - rx * 0.75, by - ry * 1.7, bx, by - ry * 1.7);
    c.bezierCurveTo(bx + rx * 0.75, by - ry * 1.7, bx + rx * 1.2, by - ry * 0.7, bx + rx * 0.8, by);
    c.quadraticCurveTo(bx, by + ry * 0.24, bx - rx * 0.8, by);
    c.fill();
    c.fillStyle = "rgba(255,255,255,.8)";
    c.beginPath();
    c.ellipse(bx - rx * 0.36, by - ry * 1.2, rx * 0.2, ry * 0.15, -0.5, 0, 7);
    c.fill();
  };
  if (protegido) {
    const voa = suave(0.28, 0.5, p);
    for (const [k, r] of [
      [-1.75, 13],
      [1.65, 16],
      [2.35, 8],
      [-2.4, 7],
    ] as const) {
      const pulo = Math.sin(voa * Math.PI) * 52 * u;
      bolha(x + k * 58 * u * voa, chao - pulo, r * u * 1.2, r * u * 0.8);
    }
  }
  bolha(x, chao + (protegido ? 0 : 6 * u), lx, ly);
}
