import { Metadata } from 'next';
import { ServicesSection } from '@/components/services/ServicesSection';
import { PaymentBlock } from '@/components/payment/PaymentBlock';
import {
  jsonLdOrganization,
  jsonLdWebsite,
  jsonLdOfferCatalog,
  jsonLdBreadcrumb,
} from '@/lib/seo/jsonLd';

export const metadata: Metadata = {
  title: 'Serviços Avulsos — CaixaLike | Joinville',
  description: 'Manutenção, SEO, segurança e performance para o seu site. Pague via PIX ou RLUSD.',
  openGraph: {
    title: 'Serviços Avulsos — CaixaLike | Joinville',
    description:
      'Manutenção, SEO, segurança e performance para o seu site. Pague via PIX ou RLUSD.',
    images: ['/img/og-image.png'],
  },
};

const jsonLd = [
  jsonLdOrganization(),
  jsonLdWebsite(),
  jsonLdBreadcrumb([
    { name: 'Início', url: '/' },
    { name: 'Serviços', url: '/servicos/' },
  ]),
  jsonLdOfferCatalog('services'),
];

export default function ServicosPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="hero" aria-labelledby="hero-title">
        <div className="container">
          <span className="hero-badge">🛠️ Serviços avulsos</span>
          <h1 id="hero-title" className="hero-title">
            Manutenção, SEO e <span className="text-red">Performance</span>
          </h1>
          <p className="hero-text">Clique no serviço desejado e pague na hora via PIX ou RLUSD.</p>
        </div>
      </section>

      <main id="conteudo" className="container">
        <ServicesSection />
        <PaymentBlock />
      </main>
    </>
  );
}
