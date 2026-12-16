import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sucesso — CaixaLike',
  description: 'Pagamento confirmado com sucesso.',
};

export default function SucessoPage() {
  return (
    <main className="container py-20 text-center">
      <div className="success-screen">
        <div className="success-icon" style={{ fontSize: '52px', marginBottom: '12px' }}>
          ✅
        </div>
        <h1 className="hero-title" style={{ marginBottom: '16px' }}>
          Pagamento Confirmado!
        </h1>
        <p className="hero-text" style={{ maxWidth: '500px', margin: '0 auto 32px' }}>
          Obrigado! Seu pagamento foi recebido e confirmado. Entraremos em contato em até 24h pelo
          WhatsApp para alinhar os próximos passos do seu projeto.
        </p>
        <div
          className="success-btns"
          style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}
        >
          <a
            href="https://wa.me/5547984459259"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-wpp"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: '#25D366',
              color: '#fff',
              padding: '12px 22px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '14px',
            }}
          >
            💬 Falar pelo WhatsApp
          </a>
          <a
            href="/"
            className="btn-outline"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              border: '1px solid rgba(255,255,255,.15)',
              color: '#fff',
              fontWeight: 700,
              fontSize: '14px',
              padding: '12px 22px',
              borderRadius: '8px',
              textDecoration: 'none',
            }}
          >
            ← Voltar ao início
          </a>
        </div>
      </div>
    </main>
  );
}
