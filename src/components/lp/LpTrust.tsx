// Segunda dobra: quem é a PROLAV, antes de pedir qualquer dado.
// Quem vem de anúncio ainda não conhece a empresa: rosto e nome dos sócios (entrevista ao TH
// Entrevista), o que é garantido e, quando houver, avaliações reais do Google.
// Player sob demanda: só a capa carrega; o YouTube (youtube-nocookie) entra no clique.
import { useState } from "react";
import { Check, Play } from "lucide-react";
import { INTERVIEW } from "@/data/closing";
import { GOOGLE_REVIEWS, LP_HERO, LP_TRUST } from "@/data/lp";
import { openWhatsApp } from "@/lib/tracking";
import { startLead } from "@/lib/qualification";
import { WhatsAppIcon } from "@/components/prolav/WhatsAppIcon";

export function LpTrust() {
  const [playing, setPlaying] = useState(false);
  const id = INTERVIEW.youtubeId;

  const start = () => {
    setPlaying(true);
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "video_entrevista_play" });
  };

  return (
    <section
      id="quem-somos"
      aria-labelledby="lp-quem-title"
      className="grain scroll-mt-16 bg-paper text-ink"
    >
      <div className="relative mx-auto max-w-7xl px-5 py-14 sm:py-20 lg:px-8 lg:py-28">
        <p className="label-mono text-ink/70">{LP_TRUST.kicker}</p>
        <h2
          id="lp-quem-title"
          className="mt-4 max-w-3xl text-[2.1rem] font-semibold leading-[1.02] sm:text-5xl"
        >
          {LP_TRUST.title} <span className="em-serif block">{LP_TRUST.titleEmphasis}</span>
        </h2>

        <div className="mt-8 grid gap-10 lg:mt-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
          <figure>
            <div className="specimen aspect-video w-full">
              {playing ? (
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                  title="TH Entrevista: Handerson Lima e Ruana Clemente, sócios da PROLAV"
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={start}
                  className="group absolute inset-0 h-full w-full"
                  aria-label={`${INTERVIEW.play}: ${INTERVIEW.source}, com Handerson Lima e Ruana Clemente`}
                >
                  <img
                    src={`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`}
                    onError={(e) => {
                      const fallback = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
                      if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                    }}
                    alt="Handerson Lima e Ruana Clemente, sócios da PROLAV, no TH Entrevista da Tribuna Hoje"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-2 right-2 flex items-center gap-2 bg-ice px-3 py-2.5 text-sm font-semibold text-navy-deep transition-colors group-hover:bg-brand-green sm:bottom-4 sm:right-4 sm:px-5 sm:py-3.5 sm:text-base">
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    {INTERVIEW.play}
                  </span>
                </button>
              )}
            </div>
            <figcaption className="mt-3 text-sm leading-snug text-ink/75">
              {LP_TRUST.caption}
            </figcaption>
          </figure>

          <div>
            {INTERVIEW.quotes.slice(0, 1).map((quote) => (
              <blockquote key={quote.name}>
                <p className="em-serif text-2xl leading-snug">“{quote.text}”</p>
                <footer className="mt-3 text-sm">
                  <strong className="font-semibold">{quote.name}</strong>{" "}
                  <span className="text-ink/70">· {quote.role}</span>
                </footer>
              </blockquote>
            ))}
            <ul className="mt-8 space-y-3 border-t border-rule pt-6">
              {LP_TRUST.assurances.map((a) => (
                <li key={a} className="flex gap-3 leading-snug">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Só aparece quando houver avaliação real cadastrada em src/data/lp.ts */}
        {GOOGLE_REVIEWS.length > 0 && (
          <div className="mt-12 border-t border-ink pt-8">
            <h3 className="text-xl font-semibold">{LP_TRUST.reviewsTitle}</h3>
            <ul className="mt-6 grid gap-8 sm:grid-cols-3">
              {GOOGLE_REVIEWS.map((r) => (
                <li key={r.name + r.date}>
                  <p className="leading-relaxed">“{r.text}”</p>
                  <p className="mt-3 text-sm text-ink/70">
                    {r.name} · {r.date}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}

        <button
          onClick={() => startLead("lp-quem-somos", LP_HERO.ctaMessage, openWhatsApp)}
          className="btn-whatsapp mt-10 min-h-14 w-full px-6 text-base sm:w-auto"
        >
          <WhatsAppIcon className="h-5 w-5 shrink-0" />
          {LP_HERO.cta}
        </button>
      </div>
    </section>
  );
}
