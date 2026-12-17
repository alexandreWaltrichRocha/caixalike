import type { Metadata, Viewport } from 'next';
import { Providers } from '@/components/providers/Providers';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import './globals.css';

// Função para tratar a URL e evitar erros de compilação
function getMetadataBase(): URL {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim();

  if (raw) {
    try {
      return new URL(
        /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
      );
    } catch {
      // URL inválida: utiliza o endereço padrão
    }
  }

  return new URL('http://localhost:3000');
}

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),

  title: {
    default: 'CaixaLike — Criação de Sites Profissionais | Joinville',
    template: '%s | CaixaLike',
  },

  description:
    'Sites profissionais prontos para vender. Pague na hora via PIX ou RLUSD.',

  keywords: [
    'criação de sites',
    'desenvolvimento web',
    'PIX',
    'RLUSD',
    'Joinville',
    'manutenção de sites',
    'hospedagem',
  ],

  authors: [
    {
      name: 'CaixaLike',
      url: 'https://caixalike.com.br',
    },
  ],

  creator: 'CaixaLike',
  publisher: 'CaixaLike',

  robots: 'index, follow',

  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: '/',
    siteName: 'CaixaLike',

    title: 'CaixaLike — Criação de Sites Profissionais | Joinville',

    description:
      'Sites profissionais prontos para vender. Pague na hora via PIX ou RLUSD.',

    images: [
      {
        url: '/img/og-image.png',
        width: 1200,
        height: 630,
        alt: 'CaixaLike — sites profissionais prontos para vender',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',

    title: 'CaixaLike — Criação de Sites Profissionais | Joinville',

    description:
      'Sites profissionais prontos para vender. Pague na hora via PIX ou RLUSD.',

    images: ['/img/og-image.png'],
  },

  icons: {
    icon: '/img/favicon.svg',
    shortcut: '/img/favicon.svg',
    apple: '/img/apple-touch-icon.png',
  },

  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#0A0A0A',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="h-full">
      <head>
        <link
          rel="preconnect"
          href="https://ddwl4m2hdecbv.cloudfront.net"
        />

        <link
          rel="dns-prefetch"
          href="https://ddwl4m2hdecbv.cloudfront.net"
        />
      </head>

      <body className="flex h-full flex-col">
        <Providers>
          <a href="#main-content" className="skip-link">
            Pular para o conteúdo
          </a>

          <Header />

          <main
            id="main-content"
            className="flex-1"
            role="main"
          >
            {children}
          </main>

          <Footer />
        </Providers>
      </body>
    </html>
  );
}
