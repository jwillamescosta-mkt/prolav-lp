// ETAPA 5 — Dúvidas (objeções do playbook), área atendida e CTA final.
export const CLOSING = {
  index: "05",
  kicker: "Antes de chamar",
  title: "As dúvidas que todo mundo tem.",
  faq: [
    { q: "A blindagem é perigosa? Pode pegar fogo?", a: "Não. A PROLAV usa impermeabilizante à base de água, não inflamável e certificado. É seguro para aplicar dentro do apartamento, perto de crianças e pets, e não altera a cor nem o toque do tecido." },
    { q: "Pode estragar ou desbotar meu tecido?", a: "Cada tecido é avaliado e testado em uma área escondida antes do tratamento. O produto e a técnica são escolhidos para a sua fibra — linho, suede, veludo ou couro." },
    { q: "Meu sofá vai ficar encharcado?", a: "Não. A extratora injeta e suga ao mesmo tempo, então a água sai junto com a sujeira. O tempo de secagem varia com o tecido e o clima do dia, e a equipe informa a previsão no orçamento." },
    { q: "Os produtos são seguros para crianças, alérgicos e pets?", a: "Sim. Os produtos são hipoalergênicos, biodegradáveis e certificados." },
    { q: "Por que custa mais do que uma lavagem comum?", a: "A limpeza informal costuma usar sabão e água em excesso, que empurram a sujeira para a espuma e favorecem o mofo. Aqui você paga por extração profissional, produto certificado e cuidado com um estofado que vale milhares de reais." },
    { q: "Como funciona o orçamento?", a: "Você manda uma foto do estofado pelo WhatsApp, conta o que quer tratar e recebe o valor. É grátis e sem compromisso." },
    { q: "Atendem empresas e emitem nota fiscal?", a: "Sim. Clínicas, escritórios, pousadas e hotéis, com nota fiscal e horário combinado para não parar o seu atendimento." },
    // Perguntas na forma como são buscadas no Google (FAQ da /orcamento)
    { q: "Quanto custa higienizar um sofá em Maceió?", a: "Depende do tamanho, do tecido e do estado do estofado. Mande uma foto pelo WhatsApp e receba o orçamento grátis e sem compromisso." },
    { q: "Quais bairros de Maceió vocês atendem?", a: "Atendemos em domicílio Ponta Verde, Pajuçara, Jatiúca, Mangabeiras, Cruz das Almas, Jacarecica, Guaxuma, Farol, Gruta de Lourdes, Serraria, Aldebaran, San Nicolas e a região metropolitana de Maceió." },
  ],
  areaTitle: "Atendimento em domicílio em Maceió e região metropolitana",
  areas: ["Ponta Verde", "Pajuçara", "Jatiúca", "Mangabeiras", "Cruz das Almas", "Jacarecica", "Guaxuma", "Farol", "Gruta de Lourdes", "Serraria", "Aldebaran", "San Nicolas"],
  finalTitle: "Seu sofá limpo por dentro.",
  finalEmphasis: "Comece com uma foto.",
  finalText: "Mande uma foto do estofado no WhatsApp e receba o orçamento. A agenda é montada por região, então quanto antes você chamar, mais perto fica a sua data.",
  cta: "Enviar foto e pedir orçamento",
  ctaMessage: "Olá, PROLAV! Quero um orçamento de higienização. Vou enviar uma foto do meu estofado.",
  microproof: "Grátis e sem compromisso · Resposta em minutos · Técnicos uniformizados",
  instagram: { handle: "@prolav_higienizacao", url: "https://www.instagram.com/prolav_higienizacao/" },
  facebook: { url: "https://www.facebook.com/prolavhigienizacaoestetica" },
  // Perfil da Empresa no Google: link público do perfil (dados estruturados) e link para avaliar
  google: {
    profileUrl: "https://maps.google.com/?cid=3782847172490641079",
    reviewUrl: "https://g.page/r/Cbc-5QN2X380ECE/review",
    reviewLabel: "Já é cliente? Avalie a PROLAV no Google",
  },
  footer: "PROLAV Higienização & Estética · Maceió/AL · Desde 2021 · Emitimos nota fiscal",
};

// Entrevista dos sócios no TH Entrevista (Tribuna Hoje), 13/11/2026 — autoridade de imprensa antes das dúvidas.
export const INTERVIEW = {
  youtubeId: "FzjEcMhDpNE",
  kicker: "Na imprensa",
  source: "TH Entrevista · Tribuna Hoje",
  date: "13 de novembro de 2026",
  title: "Higienização de estofados exige cuidados",
  titleEmphasis: "que vão além da limpeza e da estética.",
  lead: "No TH Entrevista, do portal Tribuna Hoje, os sócios Handerson Lima e Ruana Clemente explicaram os procedimentos corretos, os riscos da impermeabilização malfeita e o que verificar antes de contratar o serviço.",
  play: "Assistir à entrevista",
  quotes: [
    { text: "Cada tipo de estofado precisa de uma avaliação antes da execução do serviço. Não existe um procedimento único que possa ser aplicado em todos os materiais.", name: "Handerson Lima", role: "Sócio da PROLAV" },
    { text: "Nosso trabalho não deve ser visto apenas como uma limpeza para deixar o estofado bonito. Estamos falando de cuidado, conservação e qualidade de vida.", name: "Ruana Clemente", role: "Sócia da PROLAV" },
  ],
  checklistTitle: "Antes de contratar, verifique:",
  checklist: ["A qualificação dos profissionais", "Os produtos utilizados e sua composição", "Os equipamentos", "Os procedimentos adotados para o seu tecido"],
  checklistNote: "Na PROLAV, mostramos tudo isso antes de começar. Pergunte no WhatsApp.",
  credit: "Reportagem: Lucas França · Imagens: Edilson Omena",
  cta: "Tirar minhas dúvidas no WhatsApp",
  ctaMessage: "Olá, PROLAV! Vi a entrevista no TH Entrevista e quero tirar dúvidas sobre a higienização do meu estofado.",
};
