import { Metadata } from 'next';
import { PlansSection } from '@/components/plans/PlansSection';
import { PaymentBlock } from '@/components/payment/PaymentBlock';
import { Banner } from '@/components/layout/Banner';
import { VipGrid } from '@/components/layout/VipGrid';
import { jsonLdOrganization, jsonLdWebsite, jsonLdOfferCatalog } from '@/lib/seo/jsonLd';

export const metadata: Metadata = {
  alternates: { canonical: 'https://caixalike.com.br/' },
  title: 'Criação de Sites Profissionais | Joinville',
  description: 'Sites profissionais prontos para vender. Pague na hora via PIX ou RLUSD.',
  openGraph: {
    title: 'CaixaLike — Criação de Sites Profissionais | Joinville',
    description: 'Sites profissionais prontos para vender. Pague na hora via PIX ou RLUSD.',
    images: ['/img/og-image.png'],
  },
};

const jsonLd = [jsonLdOrganization(), jsonLdWebsite(), jsonLdOfferCatalog('creation')];

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="hero" aria-labelledby="hero-title">
        <div className="container">
          <span className="hero-badge">🚀 Sites profissionais</span>
          <h1 id="hero-title" className="hero-title">
            Seu site pronto para <span className="text-red">vender</span>
          </h1>
          <p className="hero-text">Clique no plano desejado e pague na hora via PIX ou RLUSD.</p>
        </div>
      </section>

      <main id="conteudo" className="container">
        <PlansSection type="creation" />

        <PaymentBlock />

        <Banner
          href="/servicos/"
          badge="Serviços & Planos Mensais"
          title="Manutenção · SEO · Segurança · Performance"
          description="30+ serviços avulsos + planos mensais de R$ 29 a R$ 99/mês"
        />

        <Banner
          href="/planos/"
          badge="Comunidade VIP"
          title="Grupo WhatsApp + Canal Instagram exclusivos"
          description="Ofertas, dicas e conteúdo premium a partir de R$ 29/mês"
        />

        <VipGrid />
      </main>
    </>
  );
}
