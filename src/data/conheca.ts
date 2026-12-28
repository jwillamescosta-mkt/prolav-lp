// Conteúdo da página /conheca. Textos, vídeos e caminhos ficam todos aqui.
//
// COMO TROCAR UM VÍDEO
// 1. scripts/video-conheca.sh original.mp4 nome-novo INICIO DURACAO   (gera .mp4 e capa .webp leves)
// 2. Troque o nome em `clipe("...")` abaixo. A capa acompanha sozinha.
//
// REGRAS DE TEXTO: não prometer preço nem orçamento por foto; não dizer se a avaliação é visita ou
// conversa, nem se é paga; usar "impermeabilização" ou "proteção"; só entra o que a PROLAV confirmou.
import type { Caso } from "@/lib/conheca";

export type Clipe = { video: string; capa: string };
const clipe = (nome: string): Clipe => ({
  video: `/media/conheca/${nome}.mp4`,
  capa: `/media/conheca/${nome}.webp`,
});

export type Etapa = { texto: string; alt: string } & (
  | { clipe: Clipe }
  /** Sempre o MESMO móvel nas duas fotos (pares conferidos em src/data/lp.ts). */
  | { antes: string; depois: string }
);

const foto = (nome: string) => `/media/antes-depois/${nome}-720.webp`;

export const ABERTURA = {
  pergunta: "O que está incomodando no seu estofado?",
  apoio: "Higienização e impermeabilização na sua casa, em Maceió e todo Alagoas.",
  pressa: "Estou com pressa, quero falar agora",
  clipe: clipe("abertura"),
  alt: "Equipe da PROLAV cuidando de um sofá na sala de um apartamento",
};

export type ConteudoCaso = {
  /** Nome curto, usado nos botões. */
  nome: string;
  miniatura: string;
  /** Abertura de quem já chega pelo anúncio deste assunto. */
  titulo: string;
  apoio: string;
  clipe: Clipe;
  clipeAlt: string;
  servico: { titulo: string; etapas: Etapa[]; nota: string };
  fibra: {
    titulo: string;
    /** Frases que acompanham a animação, do começo ao fim. */
    frases: string[];
  };
  avaliacao: string;
  /** Mensagem de quem pula as perguntas. */
  mensagemDireta: string;
};

export const CASOS: Record<Caso, ConteudoCaso> = {
  sujeira: {
    nome: "Sujeira e cheiro",
    miniatura: "/media/conheca/t-sujeira.webp",
    titulo: "A sujeira que dá cheiro fica no fundo do tecido",
    apoio: "É lá que a PROLAV limpa, na sua casa, em Maceió e em todo Alagoas.",
    clipe: clipe("extracao"),
    clipeAlt: "Máquina da PROLAV abrindo uma faixa limpa em um assento de sofá",
    servico: {
      titulo: "Como a gente limpa",
      etapas: [
        {
          clipe: clipe("aspirar"),
          texto: "Começa pelos cantos, onde o pó se junta.",
          alt: "Equipe da PROLAV trabalhando em um sofá na sala de um cliente",
        },
        {
          clipe: clipe("produto"),
          texto: "O produto é escolhido para aquele tecido.",
          alt: "Técnico aplicando produto no braço de um sofá claro",
        },
        {
          clipe: clipe("extracao"),
          texto: "A máquina lava e já suga. Olha a faixa limpa.",
          alt: "Máquina abrindo uma faixa limpa no assento do sofá",
        },
        {
          clipe: clipe("agua-suja"),
          texto: "Esta é a água que saiu de um estofado.",
          alt: "Água escura retirada pela máquina sendo descartada",
        },
        {
          antes: foto("sofa-linho-antes"),
          depois: foto("sofa-linho-depois"),
          texto: "Outro atendimento: o mesmo sofá, antes e depois.",
          alt: "Sofá retrátil claro",
        },
      ],
      nota: "Cenas reais de atendimentos diferentes.",
    },
    fibra: {
      titulo: "O que acontece dentro do tecido",
      frases: [
        "A sujeira desce e fica presa no pé da fibra, onde ninguém vê.",
        "A máquina solta água com produto e puxa de volta na mesma passada.",
        "A sujeira que estava no fundo sai junto com a água.",
      ],
    },
    avaliacao:
      "Cada tecido e cada sujeira pedem um cuidado. Por isso a gente olha antes de dar o valor.",
    mensagemDireta:
      "Olá, PROLAV! Meu estofado está com sujeira ou cheiro e quero pedir uma avaliação.",
  },
  mancha: {
    nome: "Mancha",
    miniatura: "/media/conheca/t-mancha.webp",
    titulo: "Antes de esfregar a mancha, deixe a gente olhar",
    apoio: "A PROLAV cuida do seu estofado na sua casa, em Maceió e em todo Alagoas.",
    clipe: clipe("mancha-perto"),
    clipeAlt: "Técnica da PROLAV olhando de perto o assento de um sofá",
    servico: {
      titulo: "Como a gente trata a mancha",
      etapas: [
        {
          clipe: clipe("mancha-produto"),
          texto: "O produto vai direto no ponto da mancha.",
          alt: "Mão com luva aplicando produto em um ponto do assento",
        },
        {
          clipe: clipe("mancha-perto"),
          texto: "A equipe acompanha de perto enquanto ele age.",
          alt: "Técnica da PROLAV observando os pontos tratados no assento",
        },
        {
          clipe: clipe("mancha-extracao"),
          texto: "Depois a máquina lava e suga tudo.",
          alt: "Bocal transparente da máquina passando no braço do sofá",
        },
        {
          clipe: clipe("mancha-pronto"),
          texto: "E o sofá volta para a sala.",
          alt: "Sofá limpo e arrumado com almofadas",
        },
        {
          antes: foto("colchao-antes"),
          depois: foto("colchao-depois"),
          texto: "Outro atendimento: o mesmo colchão, antes e depois.",
          alt: "Colchão de casal",
        },
      ],
      nota: "Cenas reais de atendimentos diferentes. Nem toda mancha sai por completo.",
    },
    fibra: {
      titulo: "O que acontece dentro do tecido",
      frases: [
        "A mancha não fica só em cima. Ela desce e gruda na fibra.",
        "O produto solta a mancha. Esfregar em casa pode espalhar.",
        "Aí a máquina puxa o que se soltou.",
      ],
    },
    avaliacao:
      "Café, gordura e urina pedem produtos diferentes. Por isso a gente olha antes de dar o valor.",
    mensagemDireta: "Olá, PROLAV! Meu estofado está com mancha e quero pedir uma avaliação.",
  },
  protecao: {
    nome: "Medo de manchar",
    miniatura: "/media/conheca/t-protecao.webp",
    titulo: "Caiu no sofá. E se ficasse só em cima do tecido?",
    apoio: "É a impermeabilização da PROLAV, feita na sua casa, em Maceió e em todo Alagoas.",
    clipe: clipe("gotas"),
    clipeAlt: "Líquido azul formando gotas em cima de um tecido protegido",
    servico: {
      titulo: "Como a gente protege",
      etapas: [
        {
          clipe: clipe("proteger-aplicar"),
          texto: "A equipe aplica o produto no estofado, na sua casa.",
          alt: "Técnico da PROLAV aplicando produto em sofás de uma sala",
        },
        {
          clipe: clipe("gotas"),
          texto: "No tecido protegido, o líquido vira gota.",
          alt: "Líquido azul formando gotas em cima do tecido",
        },
        {
          clipe: clipe("pano"),
          texto: "Dá tempo de pegar um pano e secar.",
          alt: "Mão passando um pano em um sofá laranja",
        },
      ],
      nota: "Cenas reais de atendimentos diferentes. Nenhum tecido fica à prova de tudo.",
    },
    fibra: {
      titulo: "O que muda dentro do tecido",
      frases: [
        "Sem proteção, o líquido desce entre as fibras e a mancha se espalha lá dentro.",
        "Com proteção, cada fibra ganha uma camada fina. O líquido para em cima.",
      ],
    },
    avaliacao:
      "Cada tecido recebe a proteção de um jeito. Por isso a gente olha antes de dar o valor.",
    mensagemDireta: "Olá, PROLAV! Quero proteger meu estofado e pedir uma avaliação.",
  },
};

export const DONOS = {
  titulo: "Quem vai à sua casa",
  texto: "Handerson Lima e Ruana Clemente, os donos da PROLAV.",
  alt: "Ruana Clemente e Handerson Lima, donos da PROLAV, em entrevista ao portal Tribuna Hoje",
  /** Capa pública da entrevista. Para usar uma foto própria, troque só este endereço. */
  foto: "https://i.ytimg.com/vi/FzjEcMhDpNE/maxresdefault.jpg",
  entrevista: "Ver a entrevista à Tribuna Hoje",
  garantias: [
    "Produtos seguros para crianças e pets",
    "Certificado do serviço",
    "Aceita cartão de crédito",
  ],
  garantiasProtecao: ["Impermeabilização não inflamável", "1 ano de garantia na impermeabilização"],
};

export const AVALIACAO = {
  titulo: "Primeiro a avaliação, depois o preço",
  foto: "/media/antes-depois/sofa-linho-antes-1200.webp",
  fotoAlt: "Sofá claro com o encosto escurecido e marcas no assento",
  /** x, y: ponto da foto (0 a 1) para onde a câmera vai. */
  pontos: [
    { nome: "Tecido", texto: "O que limpa um tecido pode marcar outro.", x: 0.13, y: 0.52 },
    { nome: "Mancha", texto: "O cuidado muda com o que caiu e há quanto tempo.", x: 0.62, y: 0.32 },
    { nome: "Estado", texto: "Tecido gasto pede mais delicadeza.", x: 0.8, y: 0.68 },
  ],
};

export const PEDIDO = {
  titulos: [
    "Qual é o móvel?",
    "O que você quer resolver?",
    "Onde você está?",
    "Para quando você precisa?",
  ],
  quantidade: "Quantas peças?",
  local: "Bairro ou cidade",
  localExemplo: "Ex.: Jatiúca, Maceió",
  continuar: "Continuar",
  enviar: "Abrir o WhatsApp",
  previa: "A mensagem já vai pronta. É só enviar:",
  pular: "Pular e falar agora",
};
