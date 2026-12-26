import { beforeEach, describe, expect, it } from "vitest";
import { buildWhatsAppUrl, detectSource, getLeadCode, sourcePhrase } from "@/lib/tracking";
import {
  EMPTY_QUALIFICATION, JUST_RESEARCHING, OTHER_CITY, QUALIFY_EVENT, STEP_DONE,
  composeQualifiedMessage, isComplete, scoreLead, startLead, type Qualification,
} from "@/lib/qualification";

describe("detectSource", () => {
  it("prioriza UTM, depois cliques de anúncio, depois o site de origem", () => {
    expect(detectSource({ utm_source: "meta", utm_medium: "paid" }, "", "x.com")).toBe("meta/paid");
    expect(detectSource({ gclid: "abc" }, "", "x.com")).toBe("google/ads");
    expect(detectSource({ fbclid: "abc" }, "", "x.com")).toBe("meta/ads");
    expect(detectSource({}, "https://www.google.com.br/", "x.com")).toBe("google/organico");
    expect(detectSource({}, "https://l.instagram.com/?u=1", "x.com")).toBe("meta/organico");
    expect(detectSource({}, "https://blog.exemplo.com/post", "x.com")).toBe("site/blog.exemplo.com");
    expect(detectSource({}, "", "x.com")).toBe("direto");
  });
});

describe("código do lead e link do WhatsApp", () => {
  beforeEach(() => sessionStorage.clear());

  it("gera um código curto estável na sessão (usado só nos eventos)", () => {
    const code = getLeadCode();
    expect(code).toMatch(/^PRL-[A-Z0-9]{4}$/);
    expect(getLeadCode()).toBe(code);
  });

  it("mensagem do WhatsApp sai limpa: sem código, UTM ou fbclid", () => {
    sessionStorage.setItem("prolav_utms", JSON.stringify({ utm_campaign: "teste", fbclid: "abc" }));
    sessionStorage.setItem("prolav_src", "meta/paid");
    const text = decodeURIComponent(buildWhatsAppUrl("Olá!").split("text=")[1] ?? "");
    expect(text).toBe("Olá!\n\nVi o anúncio de vocês no Instagram.");
    expect(text).not.toMatch(/ref:|utm_|fbclid|PRL-/);
  });

  it("traduz a origem em frase natural", () => {
    expect(sourcePhrase("meta/paid")).toContain("Instagram");
    expect(sourcePhrase("google/ads")).toContain("Google");
    expect(sourcePhrase("direto")).toBe("");
  });
});

describe("qualificação", () => {
  const full: Qualification = { items: ["Sofá", "Colchão"], quantity: "2 peças", area: "Jatiúca", areaDetail: "", pains: ["Manchas"], timing: "Nesta semana" };

  it("classifica pelo prazo e só com tudo respondido", () => {
    expect(scoreLead(full)).toBe("hot");
    expect(scoreLead({ ...full, timing: "Mais para a frente" })).toBe("warm");
    expect(scoreLead({ ...full, timing: JUST_RESEARCHING })).toBe("cold");
    expect(scoreLead({ ...full, items: [] })).toBe("cold");
    expect(scoreLead({ ...full, area: "" })).toBe("cold");
    expect(scoreLead({ ...full, pains: [] })).toBe("cold");
  });

  it("nenhuma etapa avança em branco, e \"Outro...\" exige o nome do lugar", () => {
    STEP_DONE.forEach((done) => expect(done(EMPTY_QUALIFICATION)).toBe(false));
    STEP_DONE.forEach((done) => expect(done(full)).toBe(true));
    expect(isComplete({ ...full, quantity: "" })).toBe(false);
    expect(isComplete({ ...full, area: OTHER_CITY })).toBe(false);
    expect(isComplete({ ...full, area: OTHER_CITY, areaDetail: "Barra de São Miguel" })).toBe(true);
  });

  it("compõe a mensagem com as quatro respostas", () => {
    expect(composeQualifiedMessage("Olá, PROLAV!", full)).toBe(
      "Olá, PROLAV!\n• Quero cuidar de: Sofá, Colchão (2 peças)\n• Local: Jatiúca\n• O que mais incomoda: Manchas\n• Para quando: Nesta semana",
    );
    expect(composeQualifiedMessage("Olá", { ...full, area: OTHER_CITY, areaDetail: " Penedo " })).toContain("• Local: Penedo\n");
  });

  it("sem o modal na página, o clique cai direto no WhatsApp", () => {
    const calls: string[] = [];
    startLead("float", "Olá", (o) => calls.push(o));
    expect(calls).toEqual(["float"]);
  });

  it("com o modal na página, o clique é entregue a ele", () => {
    const calls: string[] = [];
    const on = (e: Event) => ((e as CustomEvent).detail.handled = true);
    window.addEventListener(QUALIFY_EVENT, on);
    startLead("lp-hero", "Olá", (o) => calls.push(o));
    window.removeEventListener(QUALIFY_EVENT, on);
    expect(calls).toEqual([]);
  });
});
