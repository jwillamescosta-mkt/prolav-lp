// Conteúdo da página /conheca. Textos, vídeos e caminhos ficam todos aqui.
//
// COMO TROCAR UM VÍDEO
// 1. scripts/video-conheca.sh original.mp4 nome-novo INICIO DURACAO   (gera .mp4 e capa .webp leves)
// 2. Troque o nome em `clipe("...")` abaixo. A capa acompanha sozinha.
//
// REGRAS DE TEXTO: o orçamento é feito pelas fotos e pelo vídeo que a pessoa manda. Não prometer preço
// na hora, prazo nem negociação; usar "impermeabilização" ou "proteção"; só entra o que a PROLAV confirmou.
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

/** Par de fotos do MESMO móvel. A de depois foi ajustada só no ângulo, para as duas se encaixarem. */
export type Foto = {
  antes: string;
  depois: string;
  alt: string;
  legenda: string;
  legendaDepois: string;
  /** Ponto da foto que fica visível quando ela é cortada (0 a 1). */
  foco: [number, number];
  /** Passada de demonstração: de (x, y) até (x, y), em fração do quadro. */
  passada: [number, number, number, number];
};

export const ABERTURA = {
  /** O começo do título muda no computador, onde não há dedo na tela. */
  dedo: "o dedo",
  mouse: "o mouse",
  pergunta: "E o seu, como está?",
  direto: "Falar agora",
  mensagemDireta:
    "Olá, PROLAV! Quero pedir um orçamento para o meu estofado. Vou enviar fotos e, se der, um vídeo curto.",
};

export type ConteudoCaso = {
  /** Nome curto, usado para trocar de assunto. */
  nome: string;
  /** A resposta da pessoa para "E o seu, como está?". */
  resposta: string;
  /** Primeira tela. Com `foto`, a pessoa passa o dedo; com `clipe`, assiste ao vídeo real. */
  abertura: { titulo: string; apoio: string } & (
    { foto: Foto } | { clipe: Clipe; alt: string; legenda: string }
  );
  servico: { titulo: string; etapas: Etapa[]; nota: string };
  fibra: {
    titulo: string;
    /** Frases que acompanham a animação, do começo ao fim. */
    frases: string[];
  };
  explicacao: string;
  /** Mensagem de quem pula as perguntas. */
  mensagemDireta: string;
};

export const CASOS: Record<Caso, ConteudoCaso> = {
  sujeira: {
    nome: "Sujeira e cheiro",
    resposta: "Sujo ou com cheiro",
    abertura: {
      titulo: "neste sofá.",
      apoio: "limpam e protegem o seu na sua casa, em Maceió e todo Alagoas.",
      foto: {
        antes: "/media/conheca/dedo-sofa-antes.webp",
        depois: "/media/conheca/dedo-sofa-depois.webp",
        alt: "Sofá claro de um cliente, com o encosto escurecido e o assento marcado",
        legenda: "Sofá de um cliente, antes.",
        legendaDepois: "O mesmo sofá, depois da PROLAV.",
        foco: [0.5, 0.5],
        passada: [0.02, 0.25, 0.3, 0.25],
      },
    },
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
          antes: foto("cadeiras-losango-antes"),
          depois: foto("cadeiras-losango-depois"),
          texto: "Outro atendimento: as mesmas cadeiras, antes e depois.",
          alt: "Cadeiras claras com encosto em losangos",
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
    explicacao:
      "Cada tecido e cada sujeira pedem um cuidado. Por isso a gente olha as fotos antes de dar o valor.",
    mensagemDireta:
      "Olá, PROLAV! Meu estofado está com sujeira ou cheiro e quero pedir um orçamento. Vou enviar fotos e, se der, um vídeo curto.",
  },
  mancha: {
    nome: "Mancha",
    resposta: "Com mancha",
    abertura: {
      titulo: "nesta mancha.",
      apoio: "cuidam do seu na sua casa, em Maceió e todo Alagoas.",
      foto: {
        antes: "/media/conheca/dedo-colchao-antes.webp",
        depois: "/media/conheca/dedo-colchao-depois.webp",
        alt: "Colchão de um cliente com uma mancha grande e amarelada",
        legenda: "Colchão de um cliente, antes.",
        legendaDepois: "O mesmo colchão. Nem toda mancha sai por completo.",
        foco: [0.45, 0.5],
        passada: [0.1, 0.3, 0.44, 0.32],
      },
    },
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
          antes: foto("sofa-linho-antes"),
          depois: foto("sofa-linho-depois"),
          texto: "Outro atendimento: o mesmo sofá, antes e depois.",
          alt: "Sofá retrátil claro",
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
    explicacao:
      "Café, gordura e urina pedem produtos diferentes. Por isso a gente olha as fotos antes de dar o valor.",
    mensagemDireta:
      "Olá, PROLAV! Meu estofado está com mancha e quero pedir um orçamento. Vou enviar fotos e, se der, um vídeo curto.",
  },
  protecao: {
    nome: "Medo de manchar",
    resposta: "Limpo, quero proteger",
    abertura: {
      titulo: "Caiu no tecido. Virou gota.",
      apoio: "impermeabilizam o seu na sua casa, em Maceió e todo Alagoas.",
      clipe: clipe("gotas"),
      alt: "Líquido azul formando gotas em cima de um tecido protegido",
      legenda: "Vídeo real de um tecido protegido.",
    },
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
    explicacao:
      "Cada tecido recebe a proteção de um jeito. Por isso a gente olha as fotos antes de dar o valor.",
    mensagemDireta:
      "Olá, PROLAV! Quero proteger meu estofado e pedir um orçamento. Vou enviar fotos e, se der, um vídeo curto.",
  },
};

export const DONOS = {
  titulo: "Quem vai à sua casa",
  nomes: "Handerson e Ruana",
  texto: "Handerson Lima e Ruana Clemente, os donos da PROLAV.",
  /** Fala publicada pela Tribuna Hoje (13/11/2026). Não editar o texto. */
  fala: "Não existe um procedimento único que possa ser aplicado em todos os materiais.",
  falaDe: "Handerson Lima, à Tribuna Hoje",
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

export const PEDIDO = {
  titulo: "Mande fotos e receba seu orçamento",
  perguntas: [
    "Qual é o móvel?",
    "O que você quer resolver?",
    "Onde você está?",
    "Para quando você precisa?",
  ],
  marcou: "Você marcou:",
  trocar: "Trocar",
  pronto: "Pronto",
  quantidade: "Quantas peças?",
  local: "Outro bairro ou cidade",
  localExemplo: "Ex.: Arapiraca",
  continuar: "Continuar",
  enviar: "Abrir o WhatsApp",
  fotos: "Mande fotos e, se puder, um vídeo curto do estofado.",
  previa: "A mensagem já vai pronta:",
  pular: "Pular e falar agora",
  naoAbriu: "O WhatsApp não abriu? Toque aqui",
  instagram: "Ainda não quer chamar? Veja nosso Instagram",
  barra: "Pedir orçamento",
};
