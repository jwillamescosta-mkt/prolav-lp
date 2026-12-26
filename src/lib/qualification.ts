// Qualificação antes do WhatsApp (landing /orcamento).
// Quatro perguntas curtas e obrigatórias: o que cuidar, bairro, o que incomoda e para quando.
// A PROLAV recebe o pedido pronto e um sinal de qualidade (hot/warm/cold) para medir os anúncios.
// Regras em módulo puro e testado: a tela (LeadQualifier) só mostra o que está aqui.

export const QUALIFY_EVENT = "prolav:qualify";

export const ITEM_OPTIONS = [
  "Sofá",
  "Colchão",
  "Cadeiras / poltronas",
  "Tapete",
  "Carro ou outro",
] as const;

export const QUANTITY_OPTIONS = ["1 peça", "2 peças", "3 peças", "4 ou mais"] as const;

/** Opções que pedem para escrever o lugar. O texto vai só para o WhatsApp, nunca para os pixels. */
export const OTHER_DISTRICT = "Outro bairro de Maceió";
export const OTHER_CITY = "Outra cidade de Alagoas";

/** Dor principal (pode marcar mais de uma): pedido do dono da PROLAV, vale mais que o prazo. */
export const PAIN_OPTIONS = [
  "Manchas",
  "Mau odor / mofo",
  "Sujeira acumulada",
  "Urina (pet ou criança)",
  "Ácaros / alergia",
  "Quero proteger (impermeabilizar)",
] as const;

export const JUST_RESEARCHING = "Ainda estou pesquisando";
export const TIMING_OPTIONS = [
  "Nesta semana",
  "Nos próximos 15 dias",
  "Mais para a frente",
  JUST_RESEARCHING,
] as const;

export type LeadQuality = "hot" | "warm" | "cold";

export interface Qualification {
  items: string[];
  quantity: string;
  /** Bairro escolhido ou uma das opções "Outro...". */
  area: string;
  /** Nome do bairro ou da cidade, quando a pessoa escolhe "Outro...". */
  areaDetail: string;
  pains: string[];
  timing: string;
}

export const EMPTY_QUALIFICATION: Qualification = {
  items: [],
  quantity: "",
  area: "",
  areaDetail: "",
  pains: [],
  timing: "",
};

export const needsAreaDetail = (area: string) => area === OTHER_DISTRICT || area === OTHER_CITY;

/** Cada etapa só avança respondida. A ordem é a mesma das telas do modal. */
export const STEP_DONE: ((q: Qualification) => boolean)[] = [
  (q) => q.items.length > 0 && q.quantity !== "",
  (q) => q.area !== "" && (!needsAreaDetail(q.area) || q.areaDetail.trim().length > 1),
  (q) => q.pains.length > 0,
  (q) => q.timing !== "",
];

export const isComplete = (q: Qualification) => STEP_DONE.every((done) => done(q));
export const isResearching = (q: Qualification) => q.timing === JUST_RESEARCHING;

/** hot: quer fazer em até 15 dias; warm: respondeu tudo, mas para depois; cold: pesquisando ou incompleto. */
export function scoreLead(q: Qualification): LeadQuality {
  if (!isComplete(q) || isResearching(q)) return "cold";
  return q.timing === "Mais para a frente" ? "warm" : "hot";
}

/** Mensagem do WhatsApp com o pedido resumido (a PROLAV já sabe o que cotar). */
export function composeQualifiedMessage(base: string, q: Qualification): string {
  const lines = [base.trim()];
  if (q.items.length)
    lines.push(`• Quero cuidar de: ${q.items.join(", ")}${q.quantity ? ` (${q.quantity})` : ""}`);
  const detail = q.areaDetail.trim();
  if (q.area) lines.push(`• Local: ${needsAreaDetail(q.area) && detail ? detail : q.area}`);
  if (q.pains.length) lines.push(`• O que mais incomoda: ${q.pains.join(", ")}`);
  if (q.timing) lines.push(`• Para quando: ${q.timing}`);
  return lines.join("\n");
}

/** Respostas que o botão já entrega (ex.: "Orçar este serviço" em Colchões marca "Colchão"). */
export type LeadPreset = Partial<Pick<Qualification, "items" | "pains">>;

export interface QualifyDetail {
  origin: string;
  message: string;
  preset?: LeadPreset | undefined;
  /** O ouvinte (modal) marca como tratado; sem ele o clique cai direto no WhatsApp. */
  handled: boolean;
}

/**
 * Ponto de entrada dos CTAs: abre as perguntas se a página tiver o modal;
 * em qualquer outra página (ou sem JS do modal) abre o WhatsApp direto, sem perder o clique.
 */
export function startLead(
  origin: string,
  message: string,
  fallback: (origin: string, message: string) => void,
  preset?: LeadPreset,
) {
  if (typeof window === "undefined") return;
  const detail: QualifyDetail = { origin, message, preset, handled: false };
  window.dispatchEvent(new CustomEvent<QualifyDetail>(QUALIFY_EVENT, { detail }));
  if (!detail.handled) fallback(origin, message);
}
