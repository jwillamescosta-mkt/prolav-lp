import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ABERTURA, CASOS, DONOS, PEDIDO } from "@/data/conheca";
import {
  CASO_KEYS,
  PESQUISANDO,
  TELA_PRONTA,
  alternaMovel,
  lerCaso,
  localParaMedicao,
  mensagemDoPedido,
  notaDoPedido,
  ordemDasTelas,
  pedidoInicial,
  registraCaminho,
  registraEtapa,
} from "./conheca";

const publico = resolve(__dirname, "../../public");
const cheio = {
  ...pedidoInicial("mancha"),
  moveis: ["Sofá", "Colchão"],
  quantidade: 3,
  local: " Arapiraca ",
  prazo: "Nesta semana",
};

describe("caminho pelo link do anúncio", () => {
  it("aceita os três nomes e os apelidos", () => {
    expect(CASO_KEYS.map(lerCaso)).toEqual([...CASO_KEYS]);
    expect(lerCaso("Proteção")).toBe("protecao");
    expect(lerCaso("cheiro")).toBe("sujeira");
    expect(lerCaso("impermeabilização")).toBe("protecao");
  });
  it("valor desconhecido abre a pergunta inicial", () => {
    for (const v of [undefined, "", "xyz", 3, "constructor", ["mancha"]])
      expect(lerCaso(v)).toBeUndefined();
  });
});

describe("perguntas", () => {
  it("o problema já vem preenchido pelo caminho", () => {
    expect(pedidoInicial("protecao").problemas).toEqual(["Quero proteger"]);
    expect(TELA_PRONTA.map((ok) => ok(pedidoInicial("mancha")))).toEqual([
      false,
      true,
      false,
      false,
    ]);
  });
  it("quem já respondeu na primeira tela não responde de novo", () => {
    expect(ordemDasTelas("mancha")).toEqual([0, 2, 3]);
    expect(ordemDasTelas()).toEqual([1, 0, 2, 3]);
    expect(pedidoInicial().problemas).toEqual([]);
  });
  it("a quantidade acompanha os móveis até a pessoa mudar", () => {
    let p = alternaMovel(pedidoInicial("mancha"), "Sofá");
    expect(p.quantidade).toBe(1);
    p = alternaMovel(p, "Tapete");
    expect(p.quantidade).toBe(2);
    p = alternaMovel({ ...p, quantidade: 6 }, "Tapete");
    expect(p).toMatchObject({ moveis: ["Sofá"], quantidade: 6 });
  });
  it("monta a mensagem pronta, sem pedir foto nem preço", () => {
    const m = mensagemDoPedido(cheio);
    expect(m).toContain("• Móvel: Sofá, Colchão (3 peças)");
    expect(m).toContain("• Onde: Arapiraca\n");
    expect(m).not.toMatch(/foto|orçamento|preço/i);
  });
  it("classifica o pedido e não manda texto digitado para os pixels", () => {
    expect(notaDoPedido(cheio)).toBe("hot");
    expect(notaDoPedido({ ...cheio, prazo: "Mais para a frente" })).toBe("warm");
    expect(notaDoPedido({ ...cheio, prazo: PESQUISANDO })).toBe("cold");
    expect(localParaMedicao("Rua Tal, 10")).toBe("Outro");
    expect(localParaMedicao("Farol")).toBe("Farol");
  });
});

describe("medição do caminho", () => {
  beforeEach(() => {
    window.dataLayer = [];
    delete window.fbq;
  });
  it("registra sem Pixel e envia ao Pixel quando ele existe", () => {
    registraCaminho("mancha", "link");
    expect(window.dataLayer).toEqual([
      { event: "caminho_escolhido", caminho: "mancha", como: "link" },
    ]);
    window.fbq = vi.fn();
    registraCaminho("sujeira", "toque");
    expect(window.fbq).toHaveBeenCalledWith("trackCustom", "CaminhoEscolhido", {
      caminho: "sujeira",
      como: "toque",
    });
  });
});

describe("medição das etapas", () => {
  it("mostra até onde a pessoa foi", () => {
    window.dataLayer = [];
    window.fbq = vi.fn();
    registraEtapa("passou_o_dedo");
    expect(window.dataLayer).toEqual([{ event: "etapa_conheca", etapa: "passou_o_dedo" }]);
    expect(window.fbq).toHaveBeenCalledWith("trackCustom", "EtapaConheca", {
      etapa: "passou_o_dedo",
    });
  });
});

describe("regras de conteúdo", () => {
  const textos = JSON.stringify([ABERTURA, CASOS, DONOS, PEDIDO]);
  it("não usa o que o cliente não pode afirmar", () => {
    expect(textos).not.toMatch(
      /blindag|orçamento|gr[aá]tis|gratuit|visita|três vezes|3x|\d%|bact[ée]ria|prêmi|lavagem simples|por foto|envie|mande/i,
    );
  });
  it("todos os vídeos, capas e fotos existem", () => {
    const arquivos = [...textos.matchAll(/"(\/media\/[^"]+)"/g)].map((m) => m[1]!);
    expect(arquivos.length).toBeGreaterThan(20);
    expect(arquivos.filter((a) => !existsSync(publico + a))).toEqual([]);
  });
  it("antes e depois é sempre do mesmo móvel", () => {
    for (const k of CASO_KEYS) {
      const { abertura } = CASOS[k];
      if ("foto" in abertura)
        expect(abertura.foto.antes.replace("-antes.", "-depois.")).toBe(abertura.foto.depois);
      for (const e of CASOS[k].servico.etapas)
        if ("antes" in e) expect(e.antes.replace("-antes-", "-depois-")).toBe(e.depois);
    }
  });
  it("fica fora do Google e do sitemap", () => {
    expect(readFileSync(`${publico}/sitemap.xml`, "utf8")).not.toContain("conheca");
    expect(readFileSync(resolve(__dirname, "../routes/conheca.tsx"), "utf8")).toContain("noindex");
  });
});
