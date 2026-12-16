import { Metadata } from 'next';
import Link from 'next/link';
import {
  jsonLdOrganization,
  jsonLdWebsite,
  jsonLdBreadcrumb,
  jsonLdAboutPage,
} from '@/lib/seo/jsonLd';

export const metadata: Metadata = {
  title: 'Sobre a CaixaLike — Sites e serviços digitais | Joinville',
  description:
    'Conheça a CaixaLike: criação de sites, serviços avulsos e planos mensais de suporte, com pagamento simples por PIX ou RLUSD e atendimento direto pelo WhatsApp.',
  openGraph: {
    title: 'Sobre a CaixaLike — Sites e serviços digitais | Joinville',
    description:
      'Conheça a CaixaLike: criação de sites, serviços avulsos e planos mensais de suporte, com pagamento simples por PIX ou RLUSD e atendimento direto pelo WhatsApp.',
    images: ['/img/og-image.png'],
  },
};

const jsonLd = [
  jsonLdOrganization(),
  jsonLdWebsite(),
  jsonLdBreadcrumb([
    { name: 'Início', url: '/' },
    { name: 'Sobre', url: '/sobre/' },
  ]),
  jsonLdAboutPage(),
];

export default function SobrePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="hero" aria-labelledby="hero-title">
        <div className="container">
          <span className="hero-badge">Sobre nós</span>
          <h1 id="hero-title" className="hero-title">
            Sites que ajudam seu negócio a <span className="text-red">vender</span>
          </h1>
          <p className="hero-text">Criação, manutenção e pagamento simples em um só lugar.</p>
        </div>
      </section>

      <main id="conteudo" className="container">
        <Link href="/" className="back-link">
          ← Voltar ao início
        </Link>

        <p className="about-lead">
          A CaixaLike é um estúdio de criação de sites e serviços digitais de Joinville/SC. Ajudamos
          pequenos negócios e empresas a ter uma presença online profissional, sem complicação:
          criamos o site, cuidamos da manutenção e recebemos o pagamento direto neste portal, por
          PIX ou RLUSD.
        </p>

        <section aria-labelledby="o-que-fazemos">
          <span className="section-label">O que fazemos</span>
          <h2 id="o-que-fazemos" className="section-title">
            Do site novo à manutenção mensal
          </h2>
          <div className="about-grid">
            <Link href="/" className="about-card">
              <div className="about-icon" aria-hidden="true">
                🌐
              </div>
              <h3>Criação de sites</h3>
              <p>
                Planos Comercial, Corporativo, Empresarial e E-commerce, de site institucional a
                loja virtual.
              </p>
              <span className="about-meta">A partir de R$ 299</span>
            </Link>
            <Link href="/servicos/" className="about-card">
              <div className="about-icon" aria-hidden="true">
                🛠️
              </div>
              <h3>Serviços avulsos</h3>
              <p>
                Manutenção, conteúdo, segurança, performance, marketing e integrações, contratados
                um a um.
              </p>
              <span className="about-meta">31 serviços, a partir de R$ 10</span>
            </Link>
            <Link href="/planos/" className="about-card">
              <div className="about-icon" aria-hidden="true">
                ⭐
              </div>
              <h3>Planos mensais</h3>
              <p>Suporte contínuo com atualizações, backups e acompanhamento do seu site.</p>
              <span className="about-meta">De R$ 29 a R$ 99/mês</span>
            </Link>
            <a
              href="https://wa.me/5547984459259"
              target="_blank"
              rel="noopener noreferrer"
              className="about-card"
            >
              <div className="about-icon" aria-hidden="true">
                💬
              </div>
              <h3>Comunidade VIP</h3>
              <p>Ofertas, dicas e novidades pelo WhatsApp e pelo Instagram.</p>
              <span className="about-meta">Entrar no WhatsApp</span>
            </a>
          </div>
        </section>

        <section aria-labelledby="como-funciona">
          <span className="section-label">Como funciona</span>
          <h2 id="como-funciona" className="section-title">
            Da escolha à entrega
          </h2>
          <ol className="steps">
            <li>
              <strong>Escolha o plano ou serviço</strong>
              <span>Clique no que precisa, e o pagamento é gerado na hora.</span>
            </li>
            <li>
              <strong>Pague por PIX ou RLUSD</strong>
              <span>
                Cada pedido recebe um código, já embutido no PIX, para identificarmos seu pagamento.
              </span>
            </li>
            <li>
              <strong>Envie o comprovante pelo WhatsApp</strong>
              <span>
                Um botão abre a conversa com a mensagem pronta; é só anexar o comprovante.
              </span>
            </li>
            <li>
              <strong>Alinhamos escopo, prazo e valor final</strong>
              <span>Tudo confirmado por escrito antes de começarmos, sem cobrança surpresa.</span>
            </li>
            <li>
              <strong>Entrega e suporte</strong>
              <span>Suporte após a entrega pelo período do plano contratado.</span>
            </li>
          </ol>
        </section>

        <section aria-labelledby="nossos-principios">
          <span className="section-label">Nossos princípios</span>
          <h2 id="nossos-principios" className="section-title">
            O que você pode esperar
          </h2>
          <div className="about-grid">
            <div className="about-card">
              <div className="about-icon" aria-hidden="true">
                🔍
              </div>
              <h3>Transparência</h3>
              <p>
                Preço inicial claro, escopo combinado por escrito e regras publicadas nos{' '}
                <Link href="/termos/" className="text-red">
                  Termos de Serviço
                </Link>
                .
              </p>
            </div>
            <div className="about-card">
              <div className="about-icon" aria-hidden="true">
                ⚡
              </div>
              <h3>Pagamento simples</h3>
              <p>
                Sem cadastro e sem dados de cartão: o PIX é feito no seu banco e o site não armazena
                dados bancários.
              </p>
            </div>
            <div className="about-card">
              <div className="about-icon" aria-hidden="true">
                🤝
              </div>
              <h3>Atendimento direto</h3>
              <p>Você fala com quem faz o trabalho, pelo WhatsApp, com resposta em até 24h.</p>
            </div>
            <div className="about-card">
              <div className="about-icon" aria-hidden="true">
                🔒
              </div>
              <h3>Cuidado com seus dados</h3>
              <p>
                Explicamos o que tratamos e como exercer seus direitos na{' '}
                <Link href="/privacidade/" className="text-red">
                  Política de Privacidade
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        <section className="about-cta" aria-labelledby="cta-title">
          <h2 id="cta-title" className="section-title">
            Vamos tirar seu projeto do papel?
          </h2>
          <a
            href="https://wa.me/5547984459259"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-wpp-receipt"
          >
            💬 Falar pelo WhatsApp
          </a>
          <Link href="/contato/" className="btn-outline">
            Enviar mensagem
          </Link>
          <p className="price-note" style={{ margin: '12px auto 0' }}>
            Ou escreva para <a href="mailto:suporte@caixalike.com.br">suporte@caixalike.com.br</a> ·
            Instagram{' '}
            <a
              href="https://www.instagram.com/caixalike/"
              target="_blank"
              rel="noopener noreferrer"
            >
              @caixalike
            </a>
          </p>
        </section>
      </main>
    </>
  );
}
