// Quatro perguntas, uma por tela. No fim, o WhatsApp abre com a mensagem pronta.
import { useEffect, useMemo, useRef, useState } from "react";
import { WhatsAppIcon } from "@/components/prolav/WhatsAppIcon";
import { CASOS, PEDIDO } from "@/data/conheca";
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
  pedidoInicial,
  problemasDoCaso,
  type Caso,
} from "@/lib/conheca";
import { buildWhatsAppUrl, openWhatsApp } from "@/lib/tracking";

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

export function Perguntas({ caso }: { caso: Caso }) {
  const [tela, setTela] = useState(0);
  const [p, setP] = useState(() => pedidoInicial(caso));
  const [mexeu, setMexeu] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  const andou = useRef(false);
  const ultima = TELA_PRONTA.length - 1;
  const pronta = TELA_PRONTA[tela]!(p);

  // Trocou de caminho: o problema acompanha, a não ser que a pessoa já tenha escolhido outro
  useEffect(() => {
    if (!mexeu) setP((q) => ({ ...q, problemas: problemasDoCaso(caso) }));
  }, [caso, mexeu]);

  // A cada tela, o foco vai para a pergunta (o leitor de tela anuncia)
  useEffect(() => {
    if (!andou.current) return;
    titulo.current?.focus({ preventScroll: true });
    titulo.current?.closest("section")?.scrollIntoView({ block: "start" });
  }, [tela]);

  const vai = (n: number) => {
    andou.current = true;
    setTela(n);
  };

  const mensagem = mensagemDoPedido(p);
  const previa = useMemo(
    () =>
      tela === ultima && p.prazo
        ? new URL(buildWhatsAppUrl(mensagem)).searchParams.get("text")
        : null,
    [mensagem, p.prazo, tela, ultima],
  );

  const enviar = () =>
    openWhatsApp(`conheca-pedido-${caso}`, mensagem, {
      quality: notaDoPedido(p),
      items: p.moveis,
      pains: p.problemas,
      area: localParaMedicao(p.local),
    });

  return (
    <form
      className="cnh-caixa"
      onSubmit={(e) => {
        e.preventDefault();
        if (!pronta) return;
        if (tela < ultima) vai(tela + 1);
        else enviar();
      }}
    >
      <p className="cnh-conta">
        Pergunta {tela + 1} de {TELA_PRONTA.length}
      </p>
      <h2 ref={titulo} tabIndex={-1} key={tela}>
        {PEDIDO.titulos[tela]}
      </h2>

      {tela === 0 && (
        <>
          <Opcoes
            rotulo={PEDIDO.titulos[0]!}
            opcoes={MOVEIS}
            marcadas={p.moveis}
            aoTocar={(o) => setP(alternaMovel(p, o))}
          />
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
        </>
      )}

      {tela === 1 && (
        <Opcoes
          rotulo={PEDIDO.titulos[1]!}
          opcoes={PROBLEMAS}
          marcadas={p.problemas}
          aoTocar={(o) => {
            setMexeu(true);
            setP({ ...p, problemas: alterna(p.problemas, o) });
          }}
        />
      )}

      {tela === 2 && (
        <>
          <label className="cnh-campo">
            {PEDIDO.local}
            <input
              type="text"
              value={p.local}
              maxLength={60}
              autoComplete="off"
              enterKeyHint="next"
              placeholder={PEDIDO.localExemplo}
              onChange={(e) => setP({ ...p, local: e.target.value })}
            />
          </label>
          <Opcoes
            rotulo="Bairros de Maceió"
            opcoes={LOCAIS}
            marcadas={[p.local]}
            aoTocar={(local) => setP({ ...p, local })}
          />
        </>
      )}

      {tela === 3 && (
        <>
          <Opcoes
            rotulo={PEDIDO.titulos[3]!}
            opcoes={PRAZOS}
            marcadas={[p.prazo]}
            aoTocar={(prazo) => setP({ ...p, prazo })}
          />
          {previa && (
            <div className="cnh-previa">
              <p>{PEDIDO.previa}</p>
              <pre>{previa}</pre>
            </div>
          )}
        </>
      )}

      <button type="submit" className="cnh-botao" disabled={!pronta}>
        {tela === ultima && <WhatsAppIcon />}
        {tela === ultima ? PEDIDO.enviar : PEDIDO.continuar}
      </button>
      <div className="cnh-pe">
        {tela > 0 ? (
          <button type="button" className="cnh-fio" onClick={() => vai(tela - 1)}>
            Voltar
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          className="cnh-fio"
          onClick={() => openWhatsApp(`conheca-direto-${caso}`, CASOS[caso].mensagemDireta)}
        >
          {PEDIDO.pular}
        </button>
      </div>
    </form>
  );
}
