// Página para quem ainda não conhece a PROLAV. Fora do Google (noindex) e fora do sitemap por enquanto.
// Cada anúncio abre no seu assunto: /conheca?caso=sujeira, ?caso=mancha ou ?caso=protecao.
import { createFileRoute } from "@tanstack/react-router";
import { Conheca } from "@/components/conheca/Conheca";
import css from "@/components/conheca/conheca.css?url";
import { SITE_URL } from "@/data/lp";
import { lerCaso, type Caso } from "@/lib/conheca";

const TITULO = "Conheça a PROLAV | Cuidado com estofados em Maceió";
const DESCRICAO =
  "Veja como a PROLAV higieniza e impermeabiliza estofados na sua casa, em Maceió e em todo Alagoas.";

export const Route = createFileRoute("/conheca")({
  validateSearch: (s: Record<string, unknown>): { caso?: Caso } => {
    const caso = lerCaso(s["caso"]);
    return caso ? { caso } : {};
  },
  head: () => ({
    meta: [
      { title: TITULO },
      { name: "description", content: DESCRICAO },
      { name: "robots", content: "noindex, nofollow" },
      { name: "theme-color", content: "#FFFFFF" },
      { property: "og:title", content: TITULO },
      { property: "og:description", content: DESCRICAO },
      { property: "og:url", content: `${SITE_URL}/conheca` },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:site_name", content: "PROLAV" },
      { property: "og:image", content: `${SITE_URL}/media/conheca/og.jpg` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:title", content: TITULO },
      { name: "twitter:description", content: DESCRICAO },
      { name: "twitter:image", content: `${SITE_URL}/media/conheca/og.jpg` },
    ],
    links: [
      { rel: "stylesheet", href: css },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: "/fonts/instrument-sans.woff2",
        crossOrigin: "anonymous",
      },
    ],
  }),
  component: Pagina,
});

function Pagina() {
  const { caso } = Route.useSearch();
  const navigate = Route.useNavigate();
  const aoEscolher = async (novo: Caso) => {
    const busca = new URLSearchParams(window.location.search);
    busca.set("caso", novo);
    await navigate({ search: (s) => ({ ...s, caso: novo }), resetScroll: false });
    // O roteador lê utm_content como número e arredonda códigos longos de anúncio:
    // devolve ao endereço os parâmetros exatamente como chegaram.
    History.prototype.replaceState.call(
      window.history,
      window.history.state,
      "",
      `${window.location.pathname}?${busca}`,
    );
  };
  return <Conheca caso={caso} aoEscolher={(novo) => void aoEscolher(novo)} />;
}
