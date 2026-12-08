// Política de Privacidade (LGPD). Campos [A CONFIRMAR] devem ser preenchidos pelo responsável antes de publicar.
import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/data/lp";
import { reopenConsent } from "@/lib/consent";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Política de Privacidade | PROLAV" },
      { name: "description", content: "Como a PROLAV trata dados pessoais e usa cookies neste site." },
      { name: "robots", content: "noindex, follow" },
      { property: "og:url", content: `${SITE_URL}/privacidade` },
    ],
  }),
  component: PrivacyPage,
});

const PENDENTE = (campo: string) => <mark className="rounded bg-yellow-200 px-1 text-black">[A CONFIRMAR: {campo}]</mark>;

function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12 text-foreground">
      <a href="/orcamento" className="text-sm underline underline-offset-4">← Voltar</a>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight">Política de Privacidade</h1>
      <p className="mt-2 text-sm text-muted-foreground">Última atualização: 08/12/2026 (rascunho para revisão)</p>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">Quem somos</h2>
        <p>
          A PROLAV faz higienização e blindagem de estofados em domicílio em Maceió e região. Controlador dos dados:{" "}
          {PENDENTE("razão social")}, CNPJ {PENDENTE("CNPJ")}, {PENDENTE("endereço ou cidade/UF")}.
        </p>
        <p>
          Contato sobre privacidade (encarregado): {PENDENTE("nome e e-mail de contato")}.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">Quais dados tratamos</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>Mensagem no WhatsApp.</strong> Ao clicar para pedir orçamento, você abre uma conversa no WhatsApp. O
            que você escrever e enviar (nome, telefone, fotos, endereço) chega até nós e também é tratado pelo WhatsApp,
            conforme a política dele.
          </li>
          <li>
            <strong>Origem do acesso.</strong> Guardamos no seu navegador, por até 30 dias, de qual anúncio ou link você veio
            (parâmetros como utm_source, gclid e fbclid) e um código do pedido. Isso serve para saber qual anúncio trouxe o contato.
          </li>
          <li>
            <strong>Medição e anúncios (só com sua permissão).</strong> Se você aceitar, carregamos o Pixel da Meta e,
            quando configurados, Google Analytics, Google Ads, Google Tag Manager e Microsoft Clarity. Eles registram
            páginas visitadas, cliques e dados do dispositivo para medir resultados e mostrar anúncios.
          </li>
          <li>
            <strong>Sua escolha de cookies.</strong> Guardamos se você aceitou ou recusou, para não perguntar de novo.
          </li>
        </ul>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">Para que usamos e base legal</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>Responder seu pedido de orçamento e prestar o serviço: execução de contrato ou procedimentos preliminares (LGPD, art. 7º, V).</li>
          <li>Medir anúncios e melhorar o site: seu consentimento (art. 7º, I), que você pode recusar ou retirar a qualquer momento.</li>
          <li>Guardar a origem do contato e a escolha de cookies: legítimo interesse, limitado ao necessário (art. 7º, IX). {PENDENTE("confirmar base legal com assessoria jurídica")}</li>
        </ul>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">Com quem compartilhamos</h2>
        <p>
          Meta (WhatsApp, Facebook e Instagram) e Google, quando você aceita os cookies de medição, e a plataforma que hospeda
          este site. Não vendemos seus dados. Alguns desses serviços ficam fora do Brasil; nesses casos, o tratamento segue as
          regras de transferência internacional da LGPD.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">Por quanto tempo guardamos</h2>
        <p>
          A origem do acesso fica no navegador por até 30 dias. Dados de clientes e conversas de orçamento (como nome,
          telefone e endereço) ficam conosco por até 2 anos depois do último contato ou serviço. Você pode pedir a exclusão
          antes disso. Notas, recibos e o que a lei obriga a guardar ficam pelo prazo exigido.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">Seus direitos</h2>
        <p>
          Você pode pedir confirmação do tratamento, acesso, correção, anonimização ou exclusão dos dados, portabilidade,
          informação sobre compartilhamento e retirar o consentimento (LGPD, art. 18). Escreva para o contato acima. Você também
          pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">Cookies</h2>
        <p>Você pode mudar sua escolha quando quiser.</p>
        <button
          type="button"
          onClick={reopenConsent}
          className="inline-flex items-center justify-center rounded-md border border-input px-4 py-2 text-sm font-medium hover:bg-accent"
        >
          Gerenciar cookies
        </button>
      </section>
    </main>
  );
}
