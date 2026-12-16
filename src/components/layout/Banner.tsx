'use client';

import Link from 'next/link';

interface BannerProps {
  href: string;
  badge: string;
  title: string;
  description: string;
}

export function Banner({ href, badge, title, description }: BannerProps) {
  return (
    <Link
      href={href}
      className="banner"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        background: '#111111',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '12px',
        padding: '22px 24px',
        textDecoration: 'none',
        color: '#fff',
        transition: 'border-color 0.15s',
        marginTop: '16px',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)')}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
    >
      <div>
        <span
          className="banner-badge"
          style={{
            display: 'inline-block',
            background: 'rgba(230,57,70,.15)',
            color: '#E63946',
            border: '1px solid rgba(230,57,70,.3)',
            fontSize: '10px',
            fontWeight: 700,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            padding: '3px 10px',
            borderRadius: '20px',
            marginBottom: '8px',
          }}
        >
          {badge}
        </span>
        <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '4px' }}>{title}</h3>
        <p style={{ fontSize: '12px', color: 'var(--muted)' }}>{description}</p>
      </div>
      <div className="banner-arrow" style={{ color: '#E63946', fontSize: '22px', flexShrink: 0 }}>
        →
      </div>
    </Link>
  );
}
