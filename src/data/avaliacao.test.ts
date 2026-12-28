// Protege a /orcamento contra a volta da promessa de preço por foto (ou de avaliação grátis).
import { describe, expect, it } from "vitest";
import { CLOSING } from "./closing";
import { AVALIACAO } from "./content";
import { LP_CLOSING, LP_HERO, LP_SERVICES, LP_STEPS } from "./lp";

describe("textos de orçamento e avaliação", () => {
  it.each(
    Object.entries({ AVALIACAO, LP_HERO, LP_STEPS, LP_SERVICES, LP_CLOSING, FAQ: CLOSING.faq }),
  )("%s não promete valor por foto nem avaliação grátis", (_name, copy) => {
    expect(JSON.stringify(copy)).not.toMatch(/\bfotos?\b|imagem|grátis|gratuit/i);
  });
});
