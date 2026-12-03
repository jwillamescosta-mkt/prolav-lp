// Consentimento de cookies (LGPD): nenhum script de medição ou anúncio carrega antes do "Aceitar".
// Pixel do Meta, GA4, GTM, Google Ads e Clarity só entram aqui, depois da escolha do visitante.
import {
  CLARITY_ID,
  GA4_ID,
  GOOGLE_ADS_ID,
  GTM_ID,
  META_PIXEL_ID,
} from "@/data/analytics";

export type ConsentChoice = "granted" | "denied";

export const CONSENT_KEY = "prolav_consent";
export const CONSENT_EVENT = "prolav:consent";
/** Evento para reabrir o aviso (link "Gerenciar cookies"). */
export const CONSENT_REOPEN_EVENT = "prolav:consent-reopen";

export function getConsent(): ConsentChoice | null {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(choice: ConsentChoice) {
  try {
    window.localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    /* armazenamento bloqueado: vale só nesta visita */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: choice }));
  if (choice === "granted") loadTrackers();
}

export function reopenConsent() {
  window.dispatchEvent(new Event(CONSENT_REOPEN_EVENT));
}

function addScript(opts: { src?: string; code?: string; id: string }) {
  if (document.getElementById(opts.id)) return;
  const s = document.createElement("script");
  s.id = opts.id;
  if (opts.src) {
    s.async = true;
    s.src = opts.src;
  }
  if (opts.code) s.text = opts.code;
  document.head.appendChild(s);
}

let loaded = false;

/** Carrega os scripts de medição. Só chamar com consentimento "granted". Seguro chamar mais de uma vez. */
export function loadTrackers() {
  if (typeof window === "undefined" || loaded) return;
  if (getConsent() !== "granted") return;
  loaded = true;

  if (META_PIXEL_ID) {
    addScript({
      id: "meta-pixel",
      code: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}',{},{agent:'lovable'});fbq('track','PageView');`,
    });
  }

  if (GTM_ID) {
    addScript({
      id: "gtm",
      code: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`,
    });
  }

  if (GA4_ID || GOOGLE_ADS_ID) {
    addScript({
      id: "gtag-js",
      src: `https://www.googletagmanager.com/gtag/js?id=${GA4_ID || GOOGLE_ADS_ID}`,
    });
    addScript({
      id: "gtag-init",
      code: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());${
        GA4_ID ? `gtag('config','${GA4_ID}');` : ""
      }${GOOGLE_ADS_ID ? `gtag('config','${GOOGLE_ADS_ID}');` : ""}`,
    });
  }

  if (CLARITY_ID) {
    addScript({
      id: "clarity",
      code: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`,
    });
  }
}
