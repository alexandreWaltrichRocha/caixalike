import { Metadata } from 'next';
import { PlansSection } from '@/components/plans/PlansSection';
import { PaymentBlock } from '@/components/payment/PaymentBlock';
import { VipGrid } from '@/components/layout/VipGrid';
import {
  jsonLdOrganization,
  jsonLdWebsite,
  jsonLdOfferCatalog,
  jsonLdBreadcrumb,
} from '@/lib/seo/jsonLd';

export const metadata: Metadata = {
  title: 'Planos VIP Mensais — CaixaLike | Joinville',
  description: 'Planos mensais de suporte e manutenção para o seu site. Pague via PIX ou RLUSD.',
  openGraph: {
    title: 'Planos VIP Mensais — CaixaLike | Joinville',
    description: 'Planos mensais de suporte e manutenção para o seu site. Pague via PIX ou RLUSD.',
    images: ['/img/og-image.png'],
  },
};

const jsonLd = [
  jsonLdOrganization(),
  jsonLdWebsite(),
  jsonLdBreadcrumb([
    { name: 'Início', url: '/' },
    { name: 'Planos VIP', url: '/planos/' },
  ]),
  jsonLdOfferCatalog('monthly'),
];

export default function PlanosPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="hero" aria-labelledby="hero-title">
        <div className="container">
          <span className="hero-badge">⭐ Planos mensais</span>
          <h1 id="hero-title" className="hero-title">
            Suporte contínuo para seu <span className="text-red">site</span>
          </h1>
          <p className="hero-text">Escolha o plano ideal e pague na hora via PIX ou RLUSD.</p>
        </div>
      </section>

      <main id="conteudo" className="container">
        <PlansSection type="monthly" />
        <PaymentBlock />
        <VipGrid />
      </main>
    </>
  );
}
