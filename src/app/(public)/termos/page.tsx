import { Metadata } from 'next';
import Link from 'next/link';
import {
  jsonLdOrganization,
  jsonLdWebsite,
  jsonLdBreadcrumb,
  jsonLdWebPage,
} from '@/lib/seo/jsonLd';

export const metadata: Metadata = {
  title: 'Termos de Serviço — CaixaLike',
  description:
    'Termos e condições de uso do portal CaixaLike: contratação, pagamentos, reembolsos, responsabilidades e direitos do consumidor.',
  openGraph: {
    title: 'Termos de Serviço — CaixaLike',
    description:
      'Termos e condições de uso do portal CaixaLike: contratação, pagamentos, reembolsos, responsabilidades e direitos do consumidor.',
    images: ['/img/og-image.png'],
  },
};

const jsonLd = [
  jsonLdOrganization(),
  jsonLdWebsite(),
  jsonLdBreadcrumb([
    { name: 'Início', url: '/' },
    { name: 'Termos de Serviço', url: '/termos/' },
  ]),
  jsonLdWebPage('Termos de Serviço'),
];

export default function TermosPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="hero" style={{ paddingBottom: '24px' }}>
        <div className="container">
          <span className="hero-badge">Legal</span>
          <h1 className="hero-title">
            Termos de <span className="text-red">Serviço</span>
          </h1>
          <p className="hero-text">Regras claras para uma parceria transparente.</p>
        </div>
      </section>

      <main id="conteudo" className="container">
        <Link href="/" className="back-link">
          ← Voltar ao início
        </Link>
        <article className="legal">
          <p className="legal-updated">Última atualização: 7 de novembro de 2026.</p>

          <h2>1. Aceitação dos Termos</h2>
          <p>
            Ao usar o site <strong>caixalike.com.br</strong> ou contratar nossos serviços, você
            concorda com estes Termos. Se não concordar, não use o site nem contrate nossos
            serviços.
          </p>

          <h2>2. Serviços Oferecidos</h2>
          <p>A CaixaLike oferece:</p>
          <ul>
            <li>
              <strong>Criação de sites:</strong> planos Comercial, Corporativo, Empresarial e
              E-commerce, com escopo e prazo definidos por escrito.
            </li>
            <li>
              <strong>Serviços avulsos:</strong> manutenção, conteúdo, segurança, performance,
              marketing e integrações, contratados individualmente.
            </li>
            <li>
              <strong>Planos mensais VIP:</strong> suporte contínuo com atualizações, backups e
              acompanhamento, cobrados mensalmente de forma manual.
            </li>
          </ul>

          <h2>3. Preços e Pagamento</h2>
          <ul>
            <li>
              Os preços exibidos são <strong>valores iniciais</strong> ("a partir de"). O escopo e o
              valor final são confirmados por escrito antes da execução.
            </li>
            <li>
              Pagamento via <strong>PIX</strong> (código EMV/BR Code gerado no navegador) ou{' '}
              <strong>RLUSD</strong> (rede XRP Ledger).
            </li>
            <li>
              O site <strong>não armazena dados bancários</strong>. O PIX é feito no app do seu
              banco.
            </li>
            <li>
              Planos mensais: cobrança manual a cada ciclo, sem recorrência automática. Cancelamento
              a qualquer momento.
            </li>
            <li>
              Cada pagamento gera um <strong>código de pedido único</strong> (ex.: CLX6B4MP2G) para
              rastreabilidade.
            </li>
          </ul>

          <h2>4. Confirmação de Pagamento</h2>
          <ul>
            <li>
              Após pagar, você deve enviar o comprovante pelo WhatsApp (botão na página do pedido).
            </li>
            <li>
              A conferência é <strong>manual</strong> (extrato + comprovante). Não há confirmação
              automática via webhook no momento.
            </li>
            <li>Para RLUSD, informe também o hash da transação.</li>
            <li>O prazo para confirmação é de até 24h úteis.</li>
          </ul>

          <h2>5. Escopo, Prazo e Entrega</h2>
          <ul>
            <li>
              Escopo, prazo e valor final são definidos em <strong>documento escrito</strong>{' '}
              (proposta/contrato) assinado por ambas as partes.
            </li>
            <li>Prazos começam a contar após confirmação de pagamento e alinhamento de escopo.</li>
            <li>
              Atrasos por pendências do cliente (conteúdo, acessos, aprovações) não são de
              responsabilidade da CaixaLike.
            </li>
          </ul>

          <h2>6. Suporte Pós-Entrega</h2>
          <ul>
            <li>Planos de criação: suporte por 30 a 90 dias conforme o plano.</li>
            <li>Serviços avulsos: suporte pontual conforme descrito no serviço.</li>
            <li>Planos mensais: suporte contínuo enquanto o plano estiver ativo.</li>
          </ul>

          <h2>7. Cancelamento e Reembolso</h2>
          <ul>
            <li>
              Contratações pela internet: direito de arrependimento em até <strong>7 dias</strong>{' '}
              (art. 49 CDC), com devolução dos valores pagos, descontada a parte proporcional dos
              serviços já executados a pedido expresso.
            </li>
            <li>
              Após início da execução: reembolso proporcional ao não executado, mediante solicitação
              por escrito.
            </li>
            <li>
              Planos mensais: cancelamento a qualquer momento, sem multa. Não há reembolso de meses
              já pagos/usados.
            </li>
          </ul>

          <h2>8. Propriedade Intelectual</h2>
          <ul>
            <li>
              O site e código-fonte entregues tornam-se propriedade do cliente após pagamento
              integral.
            </li>
            <li>
              Códigos de terceiros (bibliotecas, plugins, temas) mantêm suas licenças originais.
            </li>
            <li>A CaixaLike pode exibir o projeto em portfólio, salvo oposição escrita.</li>
          </ul>

          <h2>9. Responsabilidades</h2>
          <ul>
            <li>
              A CaixaLike não se responsabiliza por: indisponibilidade de serviços de terceiros
              (hospedagem, DNS, APIs, gateways de pagamento); perdas de dados por falha do cliente
              em manter backups; danos indiretos ou lucros cessantes.
            </li>
            <li>O cliente é responsável pela legalidade do conteúdo publicado em seu site.</li>
          </ul>

          <h2>10. Privacidade</h2>
          <p>
            O tratamento de dados pessoais está descrito na{' '}
            <Link href="/privacidade/">Política de Privacidade</Link>.
          </p>

          <h2>11. Alterações nos Termos</h2>
          <p>
            Podemos atualizar estes Termos. A versão vigente estará sempre nesta página. Alterações
            materiais serão comunicadas por e-mail ou WhatsApp.
          </p>

          <h2>12. Foro</h2>
          <p>
            Fica eleito o foro da Comarca de Joinville/SC para dirimir quaisquer controvérsias, com
            renúncia a qualquer outro, por mais privilegiado que seja.
          </p>

          <h2>13. Contato</h2>
          <p>
            Dúvidas? <a href="mailto:suporte@caixalike.com.br">suporte@caixalike.com.br</a> ·
            WhatsApp{' '}
            <a href="https://wa.me/5547984459259" target="_blank" rel="noopener noreferrer">
              (47) 98445-9259
            </a>
            .
          </p>
        </article>
      </main>
    </>
  );
}
