// Uma pergunta por vez. O que a pessoa respondeu na primeira tela já vem preenchido.
// No fim, o WhatsApp abre com a mensagem pronta.
import { useEffect, useMemo, useRef, useState } from "react";
import { WhatsAppIcon } from "@/components/prolav/WhatsAppIcon";
import { CLOSING } from "@/data/closing";
import { ABERTURA, CASOS, PEDIDO } from "@/data/conheca";
import {
  LOCAIS,
  MOVEIS,
  PRAZOS,
  PROBLEMAS,
  QUANTIDADE_MAX,
  TELA_PRONTA,
  alterna,
  alternaMovel,
  localParaMedicao,
  mensagemDoPedido,
  notaDoPedido,
  ordemDasTelas,
  pedidoInicial,
  problemasDoCaso,
  registraEtapa,
  type Caso,
  type Pedido,
} from "@/lib/conheca";
import { buildWhatsAppUrl, openWhatsApp } from "@/lib/tracking";

const NOME_DA_TELA = ["movel", "problema", "local", "prazo"];

function Opcoes(props: {
  rotulo: string;
  opcoes: readonly string[];
  marcadas: string[];
  aoTocar: (o: string) => void;
}) {
  return (
    <div className="cnh-grade" role="group" aria-label={props.rotulo}>
      {props.opcoes.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={props.marcadas.includes(o)}
          onClick={() => props.aoTocar(o)}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function Perguntas({ caso }: { caso: Caso | undefined }) {
  const ordem = ordemDasTelas(caso);
  const [passo, setPasso] = useState(0);
  const [p, setP] = useState(() => pedidoInicial(caso));
  const [mexeu, setMexeu] = useState(false);
  const [trocando, setTrocando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const caixa = useRef<HTMLFormElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const andou = useRef(false);
  const tela = ordem[Math.min(passo, ordem.length - 1)]!;
  const fim = passo >= ordem.length - 1;
  const pronta = TELA_PRONTA[tela]!(p) && p.problemas.length + (tela === 1 ? 1 : 0) > 0;
  const origem = caso ?? "geral";

  // Escolheu ou trocou de assunto: o problema acompanha, a não ser que a pessoa já tenha mexido nele
  useEffect(() => {
    if (caso && !mexeu) setP((q) => ({ ...q, problemas: problemasDoCaso(caso) }));
  }, [caso, mexeu]);
  // Escolher o assunto tira uma pergunta da lista: volta para a primeira que ainda falta
  const tinhaCaso = useRef(Boolean(caso));
  useEffect(() => {
    if (Boolean(caso) !== tinhaCaso.current) {
      tinhaCaso.current = Boolean(caso);
      setPasso(0);
    }
  }, [caso]);

  // A cada tela, o foco vai para a pergunta (o leitor de tela anuncia)
  useEffect(() => {
    if (!andou.current) return;
    titulo.current?.focus({ preventScroll: true });
    const topo = caixa.current?.getBoundingClientRect().top ?? 0;
    if (topo < 64 || topo > window.innerHeight * 0.4)
      caixa.current?.scrollIntoView({ block: "start" });
  }, [passo]);

  const vai = (n: number) => {
    andou.current = true;
    if (n > passo) registraEtapa(`respondeu_${NOME_DA_TELA[tela]}`);
    setPasso(n);
  };
  /** Resposta única: marca e já segue. */
  const respondeESegue = (q: Pedido) => {
    setP(q);
    window.setTimeout(() => vai(passo + 1), 260);
  };

  const mensagem = mensagemDoPedido(p);
  const completo = TELA_PRONTA.every((ok) => ok(p));
  const url = useMemo(
    () => (fim && completo ? buildWhatsAppUrl(mensagem) : null),
    [completo, fim, mensagem],
  );

  const enviar = () => {
    setEnviado(true);
    openWhatsApp(`conheca-pedido-${origem}`, mensagem, {
      quality: notaDoPedido(p),
      items: p.moveis,
      pains: p.problemas,
      area: localParaMedicao(p.local),
    });
  };
  const problemas = (
    <Opcoes
      rotulo={PEDIDO.perguntas[1]!}
      opcoes={PROBLEMAS}
      marcadas={p.problemas}
      aoTocar={(o) => {
        setMexeu(true);
        setP({ ...p, problemas: alterna(p.problemas, o) });
      }}
    />
  );

  return (
    <form
      ref={caixa}
      className="cnh-caixa"
      onSubmit={(e) => {
        e.preventDefault();
        if (!pronta) return;
        if (!fim) vai(passo + 1);
        else if (completo) enviar();
      }}
    >
      <div
        className="cnh-passos"
        role="img"
        aria-label={`Pergunta ${passo + 1} de ${ordem.length}`}
      >
        {ordem.map((t, k) => (
          <i key={t} data-feito={k <= passo || undefined} />
        ))}
      </div>
      {caso && (
        <div className="cnh-marcou">
          <p>
            {PEDIDO.marcou} <b>{p.problemas.join(", ").toLowerCase() || "escolha abaixo"}</b>
          </p>
          <button
            type="button"
            className="cnh-fio"
            aria-expanded={trocando}
            onClick={() => setTrocando(!trocando)}
          >
            {trocando ? PEDIDO.pronto : PEDIDO.trocar}
          </button>
          {trocando && problemas}
        </div>
      )}
      <h3 ref={titulo} tabIndex={-1} key={tela}>
        {PEDIDO.perguntas[tela]}
      </h3>

      {tela === 0 && (
        <>
          <Opcoes
            rotulo={PEDIDO.perguntas[0]!}
            opcoes={MOVEIS}
            marcadas={p.moveis}
            aoTocar={(o) => setP(alternaMovel(p, o))}
          />
          {p.moveis.length > 0 && (
            <div className="cnh-quantos">
              <span id="cnh-quantos">{PEDIDO.quantidade}</span>
              <button
                type="button"
                aria-label="Diminuir"
                disabled={p.quantidade <= Math.max(1, p.moveis.length)}
                onClick={() => setP({ ...p, quantidade: p.quantidade - 1 })}
              >
                −
              </button>
              <output aria-labelledby="cnh-quantos">{p.quantidade}</output>
              <button
                type="button"
                aria-label="Aumentar"
                disabled={p.quantidade >= QUANTIDADE_MAX}
                onClick={() => setP({ ...p, quantidade: p.quantidade + 1 })}
              >
                +
              </button>
            </div>
          )}
        </>
      )}
      {tela === 1 && problemas}
      {tela === 2 && (
        <>
          <Opcoes
            rotulo="Bairros de Maceió"
            opcoes={LOCAIS}
            marcadas={[p.local]}
            aoTocar={(local) => respondeESegue({ ...p, local })}
          />
          <label className="cnh-campo">
            {PEDIDO.local}
            <input
              type="text"
              value={(LOCAIS as readonly string[]).includes(p.local) ? "" : p.local}
              maxLength={60}
              autoComplete="off"
              enterKeyHint="next"
              placeholder={PEDIDO.localExemplo}
              onChange={(e) => setP({ ...p, local: e.target.value })}
            />
          </label>
        </>
      )}
      {tela === 3 && (
        <>
          <Opcoes
            rotulo={PEDIDO.perguntas[3]!}
            opcoes={PRAZOS}
            marcadas={[p.prazo]}
            aoTocar={(prazo) => {
              if (!p.prazo) registraEtapa("respondeu_prazo");
              setP({ ...p, prazo });
            }}
          />
          {url && (
            <div className="cnh-previa">
              <p className="cnh-frase">{PEDIDO.fotos}</p>
              <p>{PEDIDO.previa}</p>
              <pre>{new URL(url).searchParams.get("text")}</pre>
            </div>
          )}
        </>
      )}

      {(pronta || tela !== 2) && (
        <button type="submit" className="cnh-botao" disabled={!pronta || (fim && !completo)}>
          {fim && <WhatsAppIcon />}
          {fim ? PEDIDO.enviar : PEDIDO.continuar}
        </button>
      )}
      {enviado && url && (
        <a className="cnh-fio" href={url} target="_blank" rel="noopener">
          {PEDIDO.naoAbriu}
        </a>
      )}
      <div className="cnh-pe">
        {passo > 0 && (
          <button type="button" className="cnh-fio" onClick={() => vai(passo - 1)}>
            Voltar
          </button>
        )}
        {!(fim && completo) && (
          <button
            type="button"
            className="cnh-fio"
            onClick={() =>
              openWhatsApp(
                `conheca-direto-${origem}`,
                caso ? CASOS[caso].mensagemDireta : ABERTURA.mensagemDireta,
              )
            }
          >
            {PEDIDO.pular}
          </button>
        )}
      </div>
      <a
        className="cnh-fio cnh-insta"
        href={CLOSING.instagram.url}
        target="_blank"
        rel="noopener"
        onClick={() => registraEtapa("abriu_instagram")}
      >
        {PEDIDO.instagram}
      </a>
    </form>
  );
}
