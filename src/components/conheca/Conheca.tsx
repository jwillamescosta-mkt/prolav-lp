// Página /conheca. A primeira tela é uma demonstração, não um menu: a pessoa passa o dedo em uma foto
// real e depois responde como está o estofado dela. Quem não responde vê a página inteira do mesmo jeito.
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { WhatsAppIcon } from "@/components/prolav/WhatsAppIcon";
import { INTERVIEW } from "@/data/closing";
import { ABERTURA, CASOS, DONOS, PEDIDO } from "@/data/conheca";
import { CONSENT_EVENT, reopenConsent } from "@/lib/consent";
import {
  CASO_KEYS,
  enviaCaminhoAosPixels,
  ordemDasTelas,
  registraCaminho,
  registraEtapa,
  type Caso,
} from "@/lib/conheca";
import { openWhatsApp } from "@/lib/tracking";
import { ClipeVideo } from "./ClipeVideo";
import { Dedo } from "./Dedo";
import { Etapas } from "./Etapas";
import { Fibras } from "./Fibras";
import logo from "./logo-claro.svg";
import { Perguntas } from "./Perguntas";

const TELAS = ["servico", "tecido", "quem", "pedido"];

const leva = (id: string) => document.getElementById(id)?.scrollIntoView();

type Props = { caso: Caso | undefined; aoEscolher: (caso: Caso) => void };

export function Conheca({ caso, aoEscolher }: Props) {
  const como = useRef<"link" | "toque">("link");
  const rolar = useRef(false);
  const visto = caso ?? "sujeira";
  const conteudo = CASOS[visto];
  const { abertura } = conteudo;

  useEffect(() => {
    if (!caso) return;
    // No próximo instante: quem já aceitou os cookies tem o Pixel ligado logo depois desta montagem
    const id = window.setTimeout(() => registraCaminho(caso, como.current), 0);
    // Aceitou depois de escolher: o caminho é enviado nessa hora
    const aceitou = (e: Event) => {
      if ((e as CustomEvent<string>).detail === "granted")
        window.setTimeout(() => enviaCaminhoAosPixels(caso, como.current), 0);
    };
    window.addEventListener(CONSENT_EVENT, aceitou);
    if (rolar.current) {
      rolar.current = false;
      leva("servico");
      document.querySelector<HTMLElement>("#servico h2")?.focus({ preventScroll: true });
    }
    return () => {
      clearTimeout(id);
      window.removeEventListener(CONSENT_EVENT, aceitou);
    };
  }, [caso]);

  const escolhe = (novo: Caso) => (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (novo === caso) return leva("servico");
    como.current = "toque";
    rolar.current = true;
    aoEscolher(novo);
  };

  return (
    <div className="cnh">
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <header className="cnh-topo">
        <img src={logo} alt="PROLAV Higienização e Estética" width={2115} height={588} />
        <button
          type="button"
          onClick={() =>
            openWhatsApp(
              `conheca-pressa-${caso ?? "geral"}`,
              caso ? conteudo.mensagemDireta : ABERTURA.mensagemDireta,
            )
          }
        >
          <WhatsAppIcon />
          {ABERTURA.direto}
        </button>
      </header>
      <main id="conteudo" tabIndex={-1}>
        <section className="cnh-abre" aria-labelledby="cnh-titulo">
          <h1 id="cnh-titulo">
            {"foto" in abertura ? (
              <>
                Passe <span className="cnh-so-dedo">{ABERTURA.dedo}</span>
                <span className="cnh-so-mouse">{ABERTURA.mouse}</span> {abertura.titulo}
              </>
            ) : (
              abertura.titulo
            )}
          </h1>
          {"foto" in abertura ? (
            <Dedo
              key={visto}
              foto={abertura.foto}
              aoLimpar={() => registraEtapa("passou_o_dedo")}
            />
          ) : (
            <figure className="cnh-foto" key={visto}>
              <div className="cnh-dedo">
                <ClipeVideo clipe={abertura.clipe} alt={abertura.alt} principal />
              </div>
              <figcaption>{abertura.legenda}</figcaption>
            </figure>
          )}
          <div className="cnh-conversa">
            <div className="cnh-gente">
              {[0, 1].map((k) => (
                <span key={k} aria-hidden="true">
                  <img src={DONOS.foto} alt="" decoding="async" />
                </span>
              ))}
              <p>
                <b>{DONOS.nomes}</b> {abertura.apoio}
              </p>
            </div>
            <h2 id="cnh-pergunta">{ABERTURA.pergunta}</h2>
            <nav className="cnh-respostas" aria-labelledby="cnh-pergunta">
              {CASO_KEYS.map((k) => (
                <a
                  key={k}
                  href={`?caso=${k}`}
                  aria-current={k === caso ? "true" : undefined}
                  onClick={escolhe(k)}
                >
                  {CASOS[k].resposta}
                </a>
              ))}
            </nav>
          </div>
        </section>

        <div id="servico">
          <nav className="cnh-abas" aria-label="Trocar de assunto">
            {CASO_KEYS.map((k) => (
              <a
                key={k}
                href={`?caso=${k}`}
                aria-current={k === visto ? "true" : undefined}
                onClick={escolhe(k)}
              >
                {CASOS[k].nome}
              </a>
            ))}
          </nav>
          <section className="cnh-tela">
            <Etapas key={visto} servico={conteudo.servico} />
          </section>
        </div>
        <section className="cnh-tela cnh-escuro" id="tecido">
          <Fibras key={visto} caso={visto} fibra={conteudo.fibra} />
        </section>
        <Quem protecao={visto === "protecao"} />
        <section className="cnh-pedido" id="pedido" aria-labelledby="cnh-pedir">
          <div>
            <h2 id="cnh-pedir">{PEDIDO.titulo}</h2>
            <p>{conteudo.avaliacao}</p>
          </div>
          <Perguntas caso={caso} />
        </section>
        <Barra perguntas={ordemDasTelas(caso).length} />
      </main>
      <footer className="cnh-rodape">
        <p>PROLAV Higienização e Estética. Maceió e todo Alagoas.</p>
        <p>
          <a href="/privacidade">Política de Privacidade</a>
          <button type="button" onClick={reopenConsent}>
            Gerenciar cookies
          </button>
        </p>
      </footer>
    </div>
  );
}

function Quem({ protecao }: { protecao: boolean }) {
  const [tocando, setTocando] = useState(false);
  const garantias = protecao ? [...DONOS.garantiasProtecao, ...DONOS.garantias] : DONOS.garantias;
  return (
    <section className="cnh-tela" id="quem">
      <div className="cnh-meio cnh-donos">
        {tocando ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${INTERVIEW.youtubeId}?autoplay=1&rel=0&playsinline=1`}
            title="Entrevista de Handerson Lima e Ruana Clemente à Tribuna Hoje"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <img src={DONOS.foto} alt={DONOS.alt} loading="lazy" decoding="async" />
        )}
      </div>
      <div className="cnh-texto">
        <h2>{DONOS.titulo}</h2>
        <p className="cnh-frase">{DONOS.texto}</p>
        <blockquote>
          <p>“{DONOS.fala}”</p>
          <cite>{DONOS.falaDe}</cite>
        </blockquote>
        <ul className="cnh-certo">
          {garantias.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
        {!tocando && (
          <button
            type="button"
            className="cnh-fio"
            onClick={() => {
              setTocando(true);
              window.dataLayer = window.dataLayer || [];
              window.dataLayer.push({ event: "video_entrevista_play" });
            }}
          >
            {DONOS.entrevista}
          </button>
        )}
      </div>
    </section>
  );
}

/** Fica sempre no mesmo lugar: descer para a próxima parte ou pedir a avaliação. */
function Barra({ perguntas }: { perguntas: number }) {
  const [atual, setAtual] = useState(-1);
  useEffect(() => {
    let quadro = 0;
    const mede = () => {
      quadro = 0;
      const meio = window.innerHeight * 0.55;
      let n = -1;
      TELAS.forEach((id, k) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < meio) n = k;
      });
      setAtual(n);
    };
    const pede = () => {
      quadro ||= requestAnimationFrame(mede);
    };
    mede();
    window.addEventListener("scroll", pede, { passive: true });
    window.addEventListener("resize", pede);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("scroll", pede);
      window.removeEventListener("resize", pede);
    };
  }, []);
  const fora = atual < 0 || atual === TELAS.length - 1;
  return (
    <div className="cnh-barra" data-fora={fora || undefined} inert={fora}>
      <button type="button" aria-label="Próxima parte" onClick={() => leva(TELAS[atual + 1]!)}>
        <Seta />
      </button>
      <button type="button" className="cnh-verde" onClick={() => leva("pedido")}>
        {PEDIDO.barra}
        <small>{perguntas} perguntas e o WhatsApp abre</small>
      </button>
    </div>
  );
}

const Seta = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m5 9 7 7 7-7" />
  </svg>
);
