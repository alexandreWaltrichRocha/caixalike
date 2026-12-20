import { Metadata } from 'next';
import Link from 'next/link';
import {
  jsonLdOrganization,
  jsonLdWebsite,
  jsonLdBreadcrumb,
  jsonLdWebPage,
} from '@/lib/seo/jsonLd';

export const metadata: Metadata = {
  title: 'Política de Privacidade — CaixaLike',
  description:
    'Como a CaixaLike trata dados pessoais: formulário, WhatsApp, pagamentos, RB2B, seus direitos pela LGPD e como exercê-los.',
  openGraph: {
    title: 'Política de Privacidade — CaixaLike',
    description:
      'Como a CaixaLike trata dados pessoais: formulário, WhatsApp, pagamentos, RB2B, seus direitos pela LGPD e como exercê-los.',
    images: ['/img/og-image.png'],
  },
};

const jsonLd = [
  jsonLdOrganization(),
  jsonLdWebsite(),
  jsonLdBreadcrumb([
    { name: 'Início', url: '/' },
    { name: 'Política de Privacidade', url: '/privacidade/' },
  ]),
  jsonLdWebPage('Política de Privacidade'),
];

export default function PrivacidadePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="hero" style={{ paddingBottom: '24px' }}>
        <div className="container">
          <span className="hero-badge">LGPD</span>
          <h1 className="hero-title">
            Política de <span className="text-red">Privacidade</span>
          </h1>
          <p className="hero-text">Transparência sobre os dados que tratamos e os seus direitos.</p>
        </div>
      </section>

      <main id="conteudo" className="container">
        <Link href="/" className="back-link">
          ← Voltar ao início
        </Link>
        <article className="legal">
          <p className="legal-updated">Última atualização: 7 de novembro de 2026.</p>
          <p>
            Esta Política explica, de forma direta, quais dados pessoais a CaixaLike trata quando
            você visita o site <strong>caixalike.com.br</strong>, fala conosco ou contrata nossos
            serviços, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 —
            LGPD).
          </p>

          <h2>1. Quem é o responsável</h2>
          <p>
            A CaixaLike, com sede em Joinville/SC, é a controladora dos dados tratados neste site.
            Para qualquer assunto sobre privacidade, fale com a gente em{' '}
            <a href="mailto:suporte@caixalike.com.br">suporte@caixalike.com.br</a> ou pelo WhatsApp{' '}
            <a href="https://wa.me/5547984459259" target="_blank" rel="noopener noreferrer">
              (47) 98445-9259
            </a>
            .
          </p>

          <h2>2. Quais dados tratamos</h2>
          <ul>
            <li>
              <strong>Formulário de contato:</strong> nome, WhatsApp, e-mail (opcional), assunto e o
              conteúdo da mensagem que você escrever.
            </li>
            <li>
              <strong>Atendimento por WhatsApp:</strong> seu número, nome de perfil, as mensagens
              trocadas e o comprovante de pagamento que você enviar, que pode conter seu nome,
              instituição financeira e dados parciais de documento.
            </li>
            <li>
              <strong>Pagamentos:</strong> o PIX é feito no aplicativo do seu banco. O site apenas
              gera, no seu navegador, o código e o QR Code;{' '}
              <strong>não recebemos nem armazenamos dados do seu cartão ou da sua conta</strong>.
              Pagamentos em RLUSD ocorrem na rede pública XRP Ledger, e o endereço da sua carteira e
              o hash da transação ficam visíveis publicamente nessa rede.
            </li>
            <li>
              <strong>Identificação de visitantes (RB2B):</strong> usamos a ferramenta RB2B, de um
              fornecedor terceiro, que pode identificar visitantes do site e relacionar a visita a
              informações profissionais, como nome, e-mail profissional, empresa, cargo e perfil
              profissional, a partir de identificadores técnicos (como endereço IP e cookies) e de
              bases de dados do fornecedor.
            </li>
            <li>
              <strong>Dados técnicos de acesso:</strong> endereço IP, tipo de navegador, páginas
              acessadas e data/hora, registrados pela hospedagem (Vercel) e pelas ferramentas acima.
            </li>
          </ul>

          <h2>3. Para que usamos e em qual base legal</h2>
          <ul>
            <li>
              Responder mensagens, enviar orçamentos e prestar os serviços contratados —{' '}
              <em>execução de contrato e procedimentos preliminares</em> (art. 7º, V).
            </li>
            <li>
              Conferir pagamentos, emitir comprovantes e cumprir obrigações fiscais e legais —{' '}
              <em>obrigação legal e exercício regular de direitos</em> (art. 7º, II e VI).
            </li>
            <li>
              Entender quem visita o site, fazer prospecção comercial de empresas e prevenir spam e
              fraudes — <em>legítimo interesse</em> (art. 7º, IX), sempre respeitando seus direitos
              e expectativas. Você pode se opor a esse uso (veja a seção 7).
            </li>
            <li>
              Qualquer outro uso que dependa de autorização será pedido a você de forma específica —{' '}
              <em>consentimento</em> (art. 7º, I).
            </li>
          </ul>
          <p>Não vendemos seus dados pessoais.</p>

          <h2>4. Com quem compartilhamos</h2>
          <p>
            Compartilhamos dados apenas com prestadores necessários ao funcionamento do site e do
            atendimento:
          </p>
          <ul>
            <li>
              <strong>FormSubmit / Resend</strong> — recebe o conteúdo do formulário de contato e o
              encaminha ao nosso e-mail.
            </li>
            <li>
              <strong>RB2B</strong> (e a rede de distribuição de conteúdo que entrega seu script) —
              identificação de visitantes, conforme a seção 2.
            </li>
            <li>
              <strong>Vercel</strong> — hospedagem do site.
            </li>
            <li>
              <strong>WhatsApp e Instagram</strong> (Meta) — canais de atendimento que você escolhe
              usar, sujeitos às políticas da Meta.
            </li>
            <li>
              <strong>Instituição financeira (PIX) e rede XRP Ledger</strong> — recebimento de
              pagamentos PIX e RLUSD.
            </li>
            <li>Autoridades públicas, quando exigido por lei ou ordem judicial.</li>
          </ul>
          <p>
            Alguns desses fornecedores estão no exterior. Nesses casos, a transferência
            internacional ocorre com base no art. 33 da LGPD e dependemos das garantias que cada
            fornecedor oferece.
          </p>

          <h2>5. Cookies e tecnologias semelhantes</h2>
          <p>
            Nosso site não usa cookies próprios para publicidade ou estatísticas. A ferramenta RB2B
            pode usar cookies ou identificadores próprios. Você pode bloquear ou apagar cookies nas
            configurações do navegador, usar extensões de bloqueio de rastreadores ou se opor ao
            tratamento conforme a seção 7. O site continua funcionando normalmente.
          </p>

          <h2>6. Por quanto tempo guardamos</h2>
          <ul>
            <li>Contatos que não viraram contratação: até 12 meses.</li>
            <li>
              Dados e comprovantes de contratações e pagamentos: até 5 anos, para cumprir obrigações
              legais e permitir a defesa em eventuais disputas.
            </li>
            <li>
              Dados de identificação de visitantes: pelo tempo necessário à finalidade e, no máximo,
              12 meses, salvo prazo menor definido pelo fornecedor.
            </li>
          </ul>
          <p>Ao fim do prazo, os dados são eliminados ou anonimizados.</p>

          <h2>7. Seus direitos</h2>
          <p>
            Nos termos do art. 18 da LGPD, você pode pedir: confirmação de que tratamos seus dados;
            acesso; correção; anonimização, bloqueio ou eliminação de dados desnecessários;
            portabilidade; informação sobre com quem compartilhamos; eliminação dos dados tratados
            com consentimento; e revogação do consentimento. Também pode{' '}
            <strong>se opor ao tratamento baseado em legítimo interesse</strong>, inclusive à
            identificação via RB2B.
          </p>
          <p>
            Para exercer qualquer direito, escreva para{' '}
            <a href="mailto:suporte@caixalike.com.br">suporte@caixalike.com.br</a> informando seu
            nome e o contato usado. Podemos pedir uma confirmação de identidade para sua segurança.
            Respondemos em até 15 dias. Se não ficar satisfeito, você pode reclamar à Autoridade
            Nacional de Proteção de Dados (ANPD).
          </p>

          <h2>8. Segurança</h2>
          <p>
            O site é servido por HTTPS e não mantém banco de dados próprio. Mesmo assim, nenhum
            sistema é 100% seguro. Se ocorrer um incidente que possa causar risco relevante a você,
            comunicaremos você e a ANPD conforme a lei.
          </p>

          <h2>9. Crianças e adolescentes</h2>
          <p>
            Nossos serviços são destinados a maiores de 18 anos e a empresas. Não coletamos
            intencionalmente dados de menores.
          </p>

          <h2>10. Alterações desta Política</h2>
          <p>
            Podemos atualizar esta Política. A versão vigente estará sempre nesta página, com a data
            da última atualização.
          </p>

          <h2>11. Contato</h2>
          <p>
            Dúvidas? <a href="mailto:suporte@caixalike.com.br">suporte@caixalike.com.br</a> ·
            WhatsApp{' '}
            <a href="https://wa.me/5547984459259" target="_blank" rel="noopener noreferrer">
              (47) 98445-9259
            </a>
            . Veja também os <Link href="/termos/">Termos de Serviço</Link>.
          </p>
        </article>
      </main>
    </>
  );
}
