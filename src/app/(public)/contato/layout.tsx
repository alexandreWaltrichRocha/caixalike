import type { Metadata } from 'next';
import {
  jsonLdOrganization,
  jsonLdWebsite,
  jsonLdBreadcrumb,
  jsonLdContactPage,
} from '@/lib/seo/jsonLd';

export const metadata: Metadata = {
  title: 'Contato — CaixaLike',
  description:
    'Entre em contato com a CaixaLike. Solicite orçamentos para criação de sites, manutenção e serviços digitais em Joinville.',
  openGraph: {
    title: 'Contato — CaixaLike',
    description:
      'Entre em contato com a CaixaLike. Solicite orçamentos para criação de sites, manutenção e serviços digitais em Joinville.',
    images: ['/img/og-image.png'],
  },
};

const jsonLd = [
  jsonLdOrganization(),
  jsonLdWebsite(),
  jsonLdBreadcrumb([
    { name: 'Início', url: '/' },
    { name: 'Contato', url: '/contato/' },
  ]),
  jsonLdContactPage(),
];

export default function ContatoLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
