'use client';

export function VipGrid() {
  return (
    <>
      <span className="section-label">Acesso direto</span>
      <div
        className="vip-grid"
        style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}
      >
        <a
          href="https://wa.me/5547984459259"
          target="_blank"
          rel="noopener noreferrer"
          className="vip-card wpp"
          style={{
            borderRadius: '12px',
            padding: '20px',
            textAlign: 'center',
            textDecoration: 'none',
            display: 'block',
            transition: 'transform 0.2s',
            background: 'rgba(37,211,102,.1)',
            border: '1px solid rgba(37,211,102,.25)',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}
        >
          <div className="vip-icon" style={{ fontSize: '24px', marginBottom: '6px' }}>
            💬
          </div>
          <div
            className="vip-title"
            style={{ fontSize: '13px', fontWeight: 800, marginBottom: '2px', color: '#25D366' }}
          >
            Grupo VIP WhatsApp
          </div>
          <div className="vip-desc" style={{ fontSize: '11px', color: 'var(--muted)' }}>
            Ofertas e novidades exclusivas
          </div>
        </a>
        <a
          href="https://www.instagram.com/caixalike/"
          target="_blank"
          rel="noopener noreferrer"
          className="vip-card ig"
          style={{
            borderRadius: '12px',
            padding: '20px',
            textAlign: 'center',
            textDecoration: 'none',
            display: 'block',
            transition: 'transform 0.2s',
            background: 'rgba(225,48,108,.1)',
            border: '1px solid rgba(225,48,108,.3)',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}
        >
          <div className="vip-icon" style={{ fontSize: '24px', marginBottom: '6px' }}>
            📸
          </div>
          <div
            className="vip-title"
            style={{ fontSize: '13px', fontWeight: 800, marginBottom: '2px', color: '#E1306C' }}
          >
            Canal VIP Instagram
          </div>
          <div className="vip-desc" style={{ fontSize: '11px', color: 'var(--muted)' }}>
            Conteúdo exclusivo e bastidores
          </div>
        </a>
      </div>
    </>
  );
}
