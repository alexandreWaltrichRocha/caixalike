import { APP_CONFIG } from '@/lib/constants';

const BASE_URL = APP_CONFIG.url;

export function jsonLdOrganization() {
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ProfessionalService'],
    '@id': `${BASE_URL}#organizacao`,
    name: 'CaixaLike',
    url: BASE_URL,
    logo: `${BASE_URL}/img/icon-512.png`,
    image: `${BASE_URL}/img/og-image.png`,
    description:
      'Criação de sites profissionais, serviços avulsos de manutenção e planos mensais de suporte. Pagamento via PIX ou RLUSD.',
    email: 'suporte@caixalike.com.br',
    telephone: '+55-47-98445-9259',
    sameAs: ['https://www.instagram.com/caixalike/'],
    areaServed: { '@type': 'Country', name: 'Brasil' },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Joinville',
      addressRegion: 'SC',
      addressCountry: 'BR',
    },
    priceRange: 'R$ 29 – R$ 4.999',
  };
}

export function jsonLdWebsite() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${BASE_URL}#site`,
    url: BASE_URL,
    name: 'CaixaLike',
    inLanguage: 'pt-BR',
    publisher: { '@id': `${BASE_URL}#organizacao` },
  };
}

export function jsonLdBreadcrumb(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${BASE_URL}${item.url}`,
    })),
  };
}

export function jsonLdOfferCatalog(type: 'creation' | 'services' | 'monthly') {
  const baseOffers = {
    creation: {
      name: 'Planos de criação de sites',
      offers: [
        {
          name: 'Plano Comercial',
          minPrice: 299,
          maxPrice: 499,
          description: 'Criação de site — Comercial',
        },
        {
          name: 'Plano Corporativo',
          minPrice: 499,
          maxPrice: 899,
          description: 'Criação de site — Corporativo',
        },
        {
          name: 'Plano Empresarial',
          minPrice: 899,
          maxPrice: 1499,
          description: 'Criação de site — Empresarial',
        },
        {
          name: 'Plano E-commerce',
          minPrice: 1499,
          maxPrice: 4999,
          description: 'Criação de site — E-commerce',
        },
      ],
    },
    services: {
      name: 'Serviços avulsos CaixaLike',
      offers: [
        {
          name: 'Atualização do site',
          price: 20,
          description: 'Atualização de versão, temas e plugins',
        },
        {
          name: 'Atualização de plugins',
          price: 29,
          description: 'Atualização segura com backup prévio',
        },
        { name: 'Monitoramento 24/7', price: 19, description: 'Monitoramento mensal de uptime' },
        { name: 'Correção de erros', price: 29, description: 'Debug e correção de bugs no site' },
        {
          name: 'Otimização de imagens',
          price: 29,
          description: 'Compressão e conversão para WebP',
        },
        {
          name: 'Troca de textos',
          price: 10,
          description: 'Substituição de textos em até 3 páginas',
        },
        {
          name: 'Troca de fotos',
          price: 10,
          description: 'Substituição de imagens em até 3 páginas',
        },
        { name: 'Nova seção', price: 49, description: 'Criação de seção personalizada' },
        { name: 'Nova página', price: 99, description: 'Criação de página completa responsiva' },
        {
          name: 'Atualização de portfólio',
          price: 29,
          description: 'Inclusão de novos trabalhos/projetos',
        },
        { name: 'Backup semanal', price: 19, description: 'Backup automático toda semana' },
        { name: 'Backup diário', price: 29, description: 'Backup automático todos os dias' },
        {
          name: 'Proteção contra ataques',
          price: 29,
          description: 'Firewall + proteção anti-DDoS',
        },
        {
          name: 'Recuperação de site hackeado',
          price: 99,
          description: 'Restauração completa com backup limpo',
        },
        { name: 'Otimização de velocidade', price: 49, description: 'Cache, minificação e CDN' },
        {
          name: 'Compressão de imagens',
          price: 29,
          description: 'Redução de peso sem perda de qualidade',
        },
        { name: 'Limpeza de cache', price: 10, description: 'Limpeza completa de cache do site' },
        {
          name: 'Revisão completa de performance',
          price: 99,
          description: 'Auditoria + relatório + otimizações',
        },
        { name: 'SEO básico', price: 49, description: 'Otimização on-page e meta tags' },
        {
          name: 'SEO avançado',
          price: 99,
          description: 'SEO técnico + palavras-chave + backlinks',
        },
        { name: 'Instalação de Pixel Meta', price: 29, description: 'Pixel do Facebook/Instagram' },
        {
          name: 'Instalação Google Analytics',
          price: 29,
          description: 'GA4 configurado e integrado',
        },
        {
          name: 'Criação de landing page',
          price: 149,
          description: 'Página de conversão otimizada',
        },
        { name: 'Criação de logo', price: 49, description: 'Logo profissional + 3 variações' },
        { name: 'Banner para site', price: 29, description: 'Banner personalizado responsivo' },
        { name: 'Configuração de domínio', price: 29, description: 'Apontamento DNS + SSL' },
        {
          name: 'Configuração de e-mail profissional',
          price: 29,
          description: 'contato@seudominio.com',
        },
        { name: 'Instalação de chatbot', price: 49, description: 'Chatbot automatizado no site' },
        {
          name: 'Integração WhatsApp API',
          price: 99,
          description: 'WhatsApp Business API no site',
        },
        { name: 'Integração Mercado Pago', price: 49, description: 'Checkout MP no site' },
        { name: 'Integração Infitipay', price: 49, description: 'Checkout Infitipay no site' },
      ],
    },
    monthly: {
      name: 'Planos mensais de suporte CaixaLike',
      offers: [
        {
          name: 'Plano Básico',
          price: 29,
          description: 'Plano Básico — suporte mensal',
          unitCode: 'MON',
        },
        {
          name: 'Plano Profissional',
          price: 49,
          description: 'Plano Profissional — suporte mensal',
          unitCode: 'MON',
        },
        {
          name: 'Plano Empresarial Mensal',
          price: 79,
          description: 'Plano Empresarial Mensal — suporte mensal',
          unitCode: 'MON',
        },
        {
          name: 'Plano E-commerce Mensal',
          price: 99,
          description: 'Plano E-commerce Mensal — suporte mensal',
          unitCode: 'MON',
        },
      ],
    },
  };

  const config = baseOffers[type];

  return {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: config.name,
    itemListElement: config.offers.map((offer, index) => {
      const offerObj: any = {
        '@type': 'Offer',
        name: offer.name,
        priceCurrency: 'BRL',
        itemOffered: {
          '@type': 'Service',
          name: offer.description,
          provider: { '@id': `${BASE_URL}#organizacao` },
        },
      };

      if ('minPrice' in offer) {
        offerObj.priceSpecification = {
          '@type': 'PriceSpecification',
          minPrice: offer.minPrice,
          maxPrice: offer.maxPrice,
          priceCurrency: 'BRL',
        };
      } else {
        offerObj.price = offer.price;
        if ('unitCode' in offer && offer.unitCode) {
          offerObj.priceSpecification = {
            '@type': 'UnitPriceSpecification',
            price: offer.price,
            priceCurrency: 'BRL',
            unitCode: (offer as { unitCode: string }).unitCode,
          };
        }
      }

      return offerObj;
    }),
  };
}

export function jsonLdAboutPage() {
  return {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'Sobre a CaixaLike',
    url: `${BASE_URL}/sobre/`,
    inLanguage: 'pt-BR',
    dateModified: '2026-11-07',
    mainEntity: { '@id': `${BASE_URL}#organizacao` },
  };
}

export function jsonLdContactPage() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contato — CaixaLike',
    url: `${BASE_URL}/contato/`,
    inLanguage: 'pt-BR',
    mainEntity: { '@id': `${BASE_URL}#organizacao` },
  };
}

export function jsonLdWebPage(name: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name,
    url: `${BASE_URL}/${name.toLowerCase().replace(/\s+/g, '-')}/`,
    inLanguage: 'pt-BR',
    dateModified: '2026-11-07',
    publisher: { '@id': `${BASE_URL}#organizacao` },
  };
}
