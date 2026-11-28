import { beforeEach, describe, expect, it } from "vitest";
import { buildWhatsAppUrl, detectSource, getLeadCode, sourcePhrase } from "@/lib/tracking";
import { composeQualifiedMessage, scoreLead, startLead, QUALIFY_EVENT } from "@/lib/qualification";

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
  it("classifica hot, warm e cold", () => {
    const base = { items: ["Sofá"], area: "Maceió" };
    expect(scoreLead({ ...base, pains: ["Manchas"] })).toBe("hot");
    expect(scoreLead({ ...base, pains: [] })).toBe("warm");
    expect(scoreLead({ items: [], area: "Maceió", pains: ["Manchas"] })).toBe("cold");
    expect(scoreLead({ items: ["Sofá"], area: "", pains: [] })).toBe("cold");
  });

  it("compõe a mensagem com o pedido resumido", () => {
    const msg = composeQualifiedMessage("Olá, PROLAV!", { items: ["Sofá", "Colchão"], area: "Maceió", pains: ["Manchas", "Urina (pet ou criança)"] });
    expect(msg).toContain("Sofá, Colchão");
    expect(msg).toContain("Local: Maceió");
    expect(msg).toContain("O que mais incomoda: Manchas, Urina (pet ou criança)");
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
