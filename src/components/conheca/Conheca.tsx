// Página /conheca: a pessoa diz o que incomoda e vê só aquele assunto, do serviço ao pedido.
import { useEffect, useRef, useState, type MouseEvent } from "react";
import logo from "@/assets/prolav-horizontal-negativo.svg";
import { WhatsAppIcon } from "@/components/prolav/WhatsAppIcon";
import { INTERVIEW } from "@/data/closing";
import { ABERTURA, AVALIACAO, CASOS, DONOS } from "@/data/conheca";
import { CONSENT_EVENT, reopenConsent } from "@/lib/consent";
import { CASO_KEYS, enviaCaminhoAosPixels, registraCaminho, type Caso } from "@/lib/conheca";
import { openWhatsApp } from "@/lib/tracking";
import { ClipeVideo } from "./ClipeVideo";
import { Etapas } from "./Etapas";
import { Fibras } from "./Fibras";
import { Perguntas } from "./Perguntas";

const TELAS = ["servico", "tecido", "quem", "avaliacao", "pedido"];
const MENSAGEM_GERAL = "Olá, PROLAV! Quero pedir uma avaliação para o meu estofado.";

const leva = (id: string) => document.getElementById(id)?.scrollIntoView();

type Props = { caso: Caso | undefined; aoEscolher: (caso: Caso) => void };

export function Conheca({ caso, aoEscolher }: Props) {
  const como = useRef<"link" | "toque">("link");
  const rolar = useRef(false);
  const conteudo = caso && CASOS[caso];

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
      <main id="conteudo" tabIndex={-1}>
        <section className="cnh-tela cnh-abre" aria-labelledby="cnh-titulo">
          <div className="cnh-meio">
            <ClipeVideo
              key={caso ?? "geral"}
              clipe={conteudo?.clipe ?? ABERTURA.clipe}
              alt={conteudo?.clipeAlt ?? ABERTURA.alt}
              principal
            />
          </div>
          <div className="cnh-texto">
            <img
              className="cnh-logo"
              src={logo}
              alt="PROLAV Higienização e Estética"
              width={2115}
              height={588}
            />
            <h1 id="cnh-titulo">{conteudo?.titulo ?? ABERTURA.pergunta}</h1>
            <p>{conteudo?.apoio ?? ABERTURA.apoio}</p>
            {conteudo && (
              <a
                className="cnh-botao"
                href="#servico"
                onClick={(e) => {
                  e.preventDefault();
                  leva("servico");
                }}
              >
                Ver como funciona
              </a>
            )}
            {conteudo && <p className="cnh-outro">Não é isso? Escolha outro assunto:</p>}
            <nav
              className={conteudo ? "cnh-casos cnh-curto" : "cnh-casos"}
              aria-label="O que está incomodando"
            >
              {CASO_KEYS.filter((k) => k !== caso).map((k) => (
                <a key={k} href={`?caso=${k}`} onClick={escolhe(k)}>
                  {!conteudo && <img src={CASOS[k].miniatura} alt="" width={200} height={200} />}
                  <span>{CASOS[k].nome}</span>
                  {!conteudo && <Seta />}
                </a>
              ))}
            </nav>
            {!conteudo && (
              <button
                type="button"
                className="cnh-fio"
                onClick={() => openWhatsApp("conheca-pressa", MENSAGEM_GERAL)}
              >
                {ABERTURA.pressa}
              </button>
            )}
          </div>
        </section>

        {caso && conteudo && (
          <>
            <nav className="cnh-abas" aria-label="Trocar de assunto">
              {CASO_KEYS.map((k) => (
                <a
                  key={k}
                  href={`?caso=${k}`}
                  aria-current={k === caso ? "true" : undefined}
                  onClick={escolhe(k)}
                >
                  {CASOS[k].nome}
                </a>
              ))}
            </nav>
            <section className="cnh-tela" id="servico">
              <Etapas key={caso} servico={conteudo.servico} />
            </section>
            <section className="cnh-tela cnh-escuro" id="tecido">
              <Fibras key={caso} caso={caso} fibra={conteudo.fibra} />
            </section>
            <Quem protecao={caso === "protecao"} />
            <Avaliacao texto={conteudo.avaliacao} />
            <section className="cnh-pedido cnh-escuro" id="pedido" aria-label="Pedir avaliação">
              <Perguntas caso={caso} />
            </section>
            <Barra caso={caso} />
          </>
        )}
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

function Avaliacao({ texto }: { texto: string }) {
  const [i, setI] = useState<number | null>(null);
  const ponto = i === null ? null : AVALIACAO.pontos[i]!;
  return (
    <section className="cnh-tela cnh-claro" id="avaliacao">
      <div className="cnh-meio cnh-lente" data-perto={ponto ? true : undefined}>
        <img
          src={AVALIACAO.foto}
          alt={AVALIACAO.fotoAlt}
          loading="lazy"
          decoding="async"
          style={
            ponto
              ? {
                  transformOrigin: `${ponto.x * 100}% ${ponto.y * 100}%`,
                  objectPosition: `${ponto.x * 100}% 50%`,
                  transform: "scale(1.9)",
                }
              : undefined
          }
        />
      </div>
      <div className="cnh-texto">
        <h2>{AVALIACAO.titulo}</h2>
        <p>{texto}</p>
        <div className="cnh-troca" role="group" aria-label="O que a gente olha">
          {AVALIACAO.pontos.map((q, k) => (
            <button
              key={q.nome}
              type="button"
              aria-pressed={k === i}
              onClick={() => setI(k === i ? null : k)}
            >
              {q.nome}
            </button>
          ))}
        </div>
        <p className="cnh-frase" key={i} aria-live="polite">
          {ponto?.texto ?? "Toque para ver o que a gente olha."}
        </p>
      </div>
    </section>
  );
}

/** Os dois botões que ficam sempre no mesmo lugar: seguir a página ou pedir a avaliação. */
function Barra({ caso }: { caso: Caso }) {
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
  }, [caso]);
  const fora = atual < 0 || atual === TELAS.length - 1;
  return (
    <div className="cnh-barra" data-fora={fora || undefined} inert={fora}>
      <button type="button" onClick={() => leva(TELAS[atual + 1]!)}>
        Continuar
      </button>
      <button type="button" className="cnh-verde" onClick={() => leva("pedido")}>
        <WhatsAppIcon />
        Pedir avaliação
      </button>
    </div>
  );
}

const Seta = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m9 5 7 7-7 7" />
  </svg>
);
