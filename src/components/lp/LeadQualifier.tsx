// Quatro perguntas, uma por tela, antes de abrir o WhatsApp na landing /orcamento.
// Só avança respondida. Quem ainda está pesquisando recebe a entrevista e os resultados primeiro,
// mas continua podendo chamar. Fechar (X/Esc) só cancela e guarda as respostas.
import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { WhatsAppIcon } from "@/components/prolav/WhatsAppIcon";
import { CLOSING } from "@/data/closing";
import { LP_QUALIFIER } from "@/data/lp";
import { openWhatsApp } from "@/lib/tracking";
import {
  EMPTY_QUALIFICATION,
  ITEM_OPTIONS,
  OTHER_CITY,
  OTHER_DISTRICT,
  PAIN_OPTIONS,
  QUALIFY_EVENT,
  QUANTITY_OPTIONS,
  STEP_DONE,
  TIMING_OPTIONS,
  composeQualifiedMessage,
  isResearching,
  needsAreaDetail,
  scoreLead,
  type Qualification,
  type QualifyDetail,
} from "@/lib/qualification";

const AREAS = [...CLOSING.areas, OTHER_DISTRICT, OTHER_CITY];
const LAST = STEP_DONE.length - 1;

const chip =
  "min-h-11 rounded-full border px-4 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green";
const chipOff = "border-ice/25 bg-transparent text-ice/85 hover:border-ice/50";
const chipOn = "border-brand-green bg-brand-green/15 font-semibold text-ice";

function Chips({
  label,
  options,
  selected,
  onPick,
}: {
  label: string;
  options: readonly string[];
  selected: string[];
  onPick: (option: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={selected.includes(o)}
          onClick={() => onPick(o)}
          className={`${chip} ${selected.includes(o) ? chipOn : chipOff}`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

// O campo "Qual cidade?" nasce no fim da lista: rola até ele sem abrir o teclado
const showField = (el: HTMLInputElement | null) => el?.scrollIntoView({ block: "nearest" });

const toggle = (list: string[], value: string) =>
  list.includes(value) ? list.filter((i) => i !== value) : [...list, value];

export function LeadQualifier() {
  const [pending, setPending] = useState<QualifyDetail | null>(null);
  const [step, setStep] = useState(0);
  const [q, setQ] = useState<Qualification>(EMPTY_QUALIFICATION);
  const [research, setResearch] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const onQualify = (e: Event) => {
      const detail = (e as CustomEvent<QualifyDetail>).detail;
      detail.handled = true;
      setStep(0);
      setResearch(false);
      if (detail.preset) setQ((cur) => ({ ...cur, ...detail.preset }));
      setPending(detail);
    };
    window.addEventListener(QUALIFY_EVENT, onQualify);
    return () => window.removeEventListener(QUALIFY_EVENT, onQualify);
  }, []);

  // A cada tela, o foco vai para a pergunta: o leitor de tela anuncia a etapa nova
  useEffect(() => {
    if (step > 0 || research) titleRef.current?.focus();
  }, [step, research]);

  const patch = (change: Partial<Qualification>) => setQ((cur) => ({ ...cur, ...change }));
  const close = () => setPending(null);

  const send = () => {
    if (!pending) return;
    openWhatsApp(pending.origin, composeQualifiedMessage(pending.message, q), {
      quality: scoreLead(q),
      items: q.items,
      area: q.area,
      pains: q.pains,
      timing: q.timing,
    });
    close();
  };

  const goTo = (id: string) => {
    close();
    // Espera o modal fechar e devolver a rolagem à página
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 250);
  };

  const next = () => {
    if (step < LAST) setStep(step + 1);
    else if (isResearching(q)) setResearch(true);
    else send();
  };

  const ready = STEP_DONE[step]?.(q) ?? false;
  const sends = step === LAST && !isResearching(q);
  const copy = LP_QUALIFIER.steps[step];

  return (
    <Dialog open={pending !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent className="max-h-[92svh] content-start overflow-y-auto border-ice/15 bg-navy-deep p-5 text-ice sm:max-w-md sm:p-6">
        {research ? (
          <>
            <DialogTitle
              ref={titleRef}
              tabIndex={-1}
              className="pr-8 text-2xl font-semibold outline-none"
            >
              {LP_QUALIFIER.research.title}
            </DialogTitle>
            <DialogDescription className="text-base leading-relaxed text-ice/80">
              {LP_QUALIFIER.research.text}
            </DialogDescription>
            <button
              type="button"
              onClick={() => goTo("quem-somos")}
              className="min-h-14 rounded-[3px] bg-ice px-6 font-semibold text-navy-deep"
            >
              {LP_QUALIFIER.research.interview}
            </button>
            <button
              type="button"
              onClick={() => goTo("resultados")}
              className="min-h-14 rounded-[3px] border border-ice/40 px-6 font-semibold"
            >
              {LP_QUALIFIER.research.results}
            </button>
            <button
              type="button"
              onClick={send}
              className="min-h-11 text-sm text-ice/80 underline underline-offset-4 hover:text-ice"
            >
              {LP_QUALIFIER.research.talk}
            </button>
          </>
        ) : (
          <>
            <div className="pr-8">
              <p className="label-mono text-ice/75">
                Pergunta {step + 1} de {STEP_DONE.length}
              </p>
              <div aria-hidden="true" className="mt-3 flex gap-1.5">
                {STEP_DONE.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1 flex-1 ${i <= step ? "bg-brand-green" : "bg-ice/20"}`}
                  />
                ))}
              </div>
            </div>
            <DialogTitle
              ref={titleRef}
              tabIndex={-1}
              className="text-2xl font-semibold outline-none"
            >
              {copy?.title}
            </DialogTitle>
            <DialogDescription className="text-sm text-ice/75">{copy?.hint}</DialogDescription>

            {step === 0 && (
              <>
                <Chips
                  label="O que você quer cuidar"
                  options={ITEM_OPTIONS}
                  selected={q.items}
                  onPick={(o) => patch({ items: toggle(q.items, o) })}
                />
                <p className="mt-2 text-sm font-semibold">Quantas peças, no total?</p>
                <Chips
                  label="Quantas peças"
                  options={QUANTITY_OPTIONS}
                  selected={[q.quantity]}
                  onPick={(quantity) => patch({ quantity })}
                />
              </>
            )}

            {step === 1 && (
              <>
                <Chips
                  label="Seu bairro"
                  options={AREAS}
                  selected={[q.area]}
                  onPick={(area) => patch({ area, areaDetail: "" })}
                />
                {needsAreaDetail(q.area) && (
                  <label className="block text-sm font-semibold">
                    {q.area === OTHER_CITY ? "Qual cidade?" : "Qual bairro?"}
                    <input
                      ref={showField}
                      type="text"
                      value={q.areaDetail}
                      maxLength={60}
                      autoComplete="off"
                      onChange={(e) => patch({ areaDetail: e.target.value })}
                      // 16px: abaixo disso o iPhone dá zoom ao tocar no campo
                      className="mt-2 block h-12 scroll-mb-40 w-full rounded-[3px] border border-ice/40 bg-navy px-3.5 text-base font-normal text-ice"
                    />
                  </label>
                )}
              </>
            )}

            {step === 2 && (
              <Chips
                label="O que mais incomoda"
                options={PAIN_OPTIONS}
                selected={q.pains}
                onPick={(o) => patch({ pains: toggle(q.pains, o) })}
              />
            )}

            {step === 3 && (
              <Chips
                label="Para quando"
                options={TIMING_OPTIONS}
                selected={[q.timing]}
                onPick={(timing) => patch({ timing })}
              />
            )}

            {/* Preso embaixo: em tela pequena, a lista rola e o botão continua à vista */}
            <div className="sticky -bottom-5 -mx-5 -mb-5 grid gap-1 bg-navy-deep px-5 pb-4 pt-3 sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:px-6">
              <button
                type="button"
                disabled={!ready}
                onClick={next}
                className={`min-h-14 w-full px-6 text-base disabled:cursor-not-allowed disabled:opacity-40 ${
                  sends ? "btn-whatsapp" : "rounded-[3px] bg-ice font-semibold text-navy-deep"
                }`}
              >
                {sends && <WhatsAppIcon className="h-5 w-5 shrink-0" />}
                {sends ? LP_QUALIFIER.send : LP_QUALIFIER.next}
              </button>
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 text-sm text-ice/80 hover:text-ice"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Voltar
                </button>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
