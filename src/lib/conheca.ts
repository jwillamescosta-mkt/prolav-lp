// Regras da página /conheca (sem tela, testáveis): caminhos, perguntas, mensagem e medição.
// Adaptado do módulo de perguntas da /orcamento, sem alterar aquele arquivo.
import type { LeadQuality } from "@/lib/qualification";

export const CASO_KEYS = ["sujeira", "mancha", "protecao"] as const;
export type Caso = (typeof CASO_KEYS)[number];

/** Outras palavras aceitas no link do anúncio (?caso=...). */
const APELIDOS: Record<string, Caso> = {
  cheiro: "sujeira",
  limpeza: "sujeira",
  higienizacao: "sujeira",
  manchas: "mancha",
  proteger: "protecao",
  impermeabilizacao: "protecao",
};

/** Lê o ?caso= do link. Valor desconhecido abre a página sem escolha feita. */
export function lerCaso(valor: unknown): Caso | undefined {
  if (typeof valor !== "string") return undefined;
  const v = valor
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return CASO_KEYS.find((k) => k === v) ?? (Object.hasOwn(APELIDOS, v) ? APELIDOS[v] : undefined);
}

export const MOVEIS = ["Sofá", "Colchão", "Cadeira", "Poltrona", "Tapete", "Outro"] as const;
export const QUANTIDADE_MAX = 20;
export const PROBLEMAS = ["Sujeira", "Mau cheiro", "Mancha", "Urina", "Quero proteger"] as const;
export const LOCAIS = [
  "Ponta Verde",
  "Pajuçara",
  "Jatiúca",
  "Farol",
  "Serraria",
  "Mangabeiras",
] as const;
export const PESQUISANDO = "Ainda estou pesquisando";
export const PRAZOS = [
  "Nesta semana",
  "Nos próximos 15 dias",
  "Mais para a frente",
  PESQUISANDO,
] as const;

export interface Pedido {
  moveis: string[];
  quantidade: number;
  problemas: string[];
  local: string;
  prazo: string;
}

const PROBLEMAS_DO_CASO: Record<Caso, string[]> = {
  sujeira: ["Sujeira", "Mau cheiro"],
  mancha: ["Mancha"],
  protecao: ["Quero proteger"],
};

export const problemasDoCaso = (caso: Caso) => [...PROBLEMAS_DO_CASO[caso]];

export const pedidoInicial = (caso?: Caso): Pedido => ({
  moveis: [],
  quantidade: 1,
  problemas: caso ? problemasDoCaso(caso) : [],
  local: "",
  prazo: "",
});

/** O que cada tela precisa para liberar o botão, na ordem das perguntas. */
export const TELA_PRONTA: ((p: Pedido) => boolean)[] = [
  (p) => p.moveis.length > 0,
  (p) => p.problemas.length > 0,
  (p) => p.local.trim().length > 1,
  (p) => p.prazo !== "",
];

/**
 * Ordem das perguntas. Quem já disse como está o estofado na primeira tela não responde de novo:
 * o problema aparece preenchido e pode ser trocado.
 */
export const ordemDasTelas = (caso?: Caso): number[] => (caso ? [0, 2, 3] : [1, 0, 2, 3]);

/** Marca ou desmarca um móvel. A quantidade nunca fica menor que o número de móveis marcados. */
export function alternaMovel(p: Pedido, movel: string): Pedido {
  const moveis = alterna(p.moveis, movel);
  // Quem não mexeu na quantidade acompanha a contagem de móveis marcados
  const seguia = p.quantidade === Math.max(1, p.moveis.length);
  const minimo = Math.max(1, moveis.length);
  return { ...p, moveis, quantidade: seguia ? minimo : Math.max(minimo, p.quantidade) };
}

export const alterna = (lista: string[], valor: string) =>
  lista.includes(valor) ? lista.filter((i) => i !== valor) : [...lista, valor];

export function mensagemDoPedido(p: Pedido): string {
  const pecas = p.quantidade === 1 ? "1 peça" : `${p.quantidade} peças`;
  return [
    "Olá, PROLAV! Conheci o trabalho de vocês pela página e quero pedir um orçamento.",
    `• Móvel: ${p.moveis.join(", ")} (${pecas})`,
    `• Preciso resolver: ${p.problemas.join(", ")}`,
    `• Onde: ${p.local.trim()}`,
    `• Para quando: ${p.prazo}`,
    "Vou enviar fotos e, se der, um vídeo curto.",
  ].join("\n");
}

/** Mesma régua da /orcamento: até 15 dias é quente, mais para a frente é morno, pesquisando é frio. */
export function notaDoPedido(p: Pedido): LeadQuality {
  if (!TELA_PRONTA.every((ok) => ok(p)) || p.prazo === PESQUISANDO) return "cold";
  return p.prazo === "Mais para a frente" ? "warm" : "hot";
}

/** Texto digitado pela pessoa não vai para os pixels: só o bairro escolhido na lista. */
export const localParaMedicao = (local: string) =>
  (LOCAIS as readonly string[]).includes(local) ? local : "Outro";

/** Registra o caminho escolhido. O Pixel só existe depois do aceite dos cookies. */
export function registraCaminho(caso: Caso, como: "link" | "toque") {
  const dados = { caminho: caso, como };
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "caminho_escolhido", ...dados });
  enviaCaminhoAosPixels(caso, como);
}

export function enviaCaminhoAosPixels(caso: Caso, como: "link" | "toque") {
  const dados = { caminho: caso, como };
  if (typeof window.fbq === "function") window.fbq("trackCustom", "CaminhoEscolhido", dados);
  if (typeof window.gtag === "function") window.gtag("event", "caminho_escolhido", dados);
}

/** Até onde a pessoa foi: passou o dedo, respondeu cada pergunta. Mostra em que ponto elas desistem. */
export function registraEtapa(etapa: string) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "etapa_conheca", etapa });
  if (typeof window.fbq === "function") window.fbq("trackCustom", "EtapaConheca", { etapa });
  if (typeof window.gtag === "function") window.gtag("event", "etapa_conheca", { etapa });
}

/**
 * Cena das fibras em cada ponto da rolagem (t de 0 a 1). Na proteção, a primeira metade mostra o
 * tecido sem proteção e a segunda repete a queda com proteção. As pontas ficam paradas para dar
 * tempo de ler.
 */
export function cenaDaRolagem(caso: Caso, t: number) {
  const entre = (a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  if (caso === "protecao") {
    const protegido = t >= 0.5;
    return { p: protegido ? entre(0.5, 0.92) : entre(0.02, 0.44), protegido, frase: +protegido };
  }
  const p = 0.12 + 0.88 * entre(0.02, 0.92);
  return { p, protegido: false, frase: p < 0.36 ? 0 : p < 0.74 ? 1 : 2 };
}
