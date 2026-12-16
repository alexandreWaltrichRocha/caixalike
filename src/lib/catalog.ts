/**
 * Catálogo estático (fonte de verdade de fallback).
 * Usado pelo site quando o Supabase não está configurado/populado e pela API
 * para obter o preço no SERVIDOR (o navegador nunca define o valor de planos/serviços).
 */

export interface CatalogPlan {
  slug: string;
  name: string;
  type: 'site_creation' | 'monthly_vip';
  price_cents: number;
  price_max_cents: number | null;
  features: string[];
}

export interface CatalogService {
  slug: string;
  name: string;
  description: string;
  category: string;
  price_cents: number;
}

export const CATALOG_PLANS: CatalogPlan[] = [
  {
    slug: 'comercial',
    name: 'Plano Comercial',
    type: 'site_creation',
    price_cents: 29900,
    price_max_cents: 49900,
    features: [
      'Site responsivo até 5 páginas',
      'Integração PIX + WhatsApp',
      'Domínio e hospedagem 1º ano',
      'Suporte por 30 dias',
    ],
  },
  {
    slug: 'corporativo',
    name: 'Plano Corporativo',
    type: 'site_creation',
    price_cents: 49900,
    price_max_cents: 89900,
    features: [
      'Site completo até 10 páginas',
      'Blog, catálogo e formulários',
      'Integração redes sociais',
      'SEO básico incluído',
      'Suporte por 60 dias',
    ],
  },
  {
    slug: 'empresarial',
    name: 'Plano Empresarial',
    type: 'site_creation',
    price_cents: 89900,
    price_max_cents: 149900,
    features: [
      'Site ilimitado com painel admin',
      'Sistema de agendamento online',
      'Google Analytics integrado',
      'E-mail corporativo incluso',
      'Suporte por 90 dias',
    ],
  },
  {
    slug: 'ecommerce',
    name: 'Plano E-commerce',
    type: 'site_creation',
    price_cents: 149900,
    price_max_cents: 499900,
    features: [
      'Loja virtual com catálogo ilimitado',
      'Checkout PIX, cartão e boleto',
      'Painel de pedidos e estoque',
      'Integração Correios + transportadoras',
      'Suporte premium por 6 meses',
    ],
  },
  {
    slug: 'basico',
    name: 'Plano Básico',
    type: 'monthly_vip',
    price_cents: 2900,
    price_max_cents: null,
    features: [
      'Atualização mensal',
      'Backup semanal',
      'Suporte por e-mail',
      '1 hora de manutenção',
    ],
  },
  {
    slug: 'profissional',
    name: 'Plano Profissional',
    type: 'monthly_vip',
    price_cents: 4900,
    price_max_cents: null,
    features: [
      'Atualização quinzenal',
      'Backup diário',
      'Suporte WhatsApp prioritário',
      '3 horas de manutenção',
      'SEO básico mensal',
      'Relatório de performance',
    ],
  },
  {
    slug: 'empresarial-mensal',
    name: 'Plano Empresarial Mensal',
    type: 'monthly_vip',
    price_cents: 7900,
    price_max_cents: null,
    features: [
      'Atualização semanal',
      'Backup diário + offsite',
      'Suporte 24/7 WhatsApp',
      '6 horas de manutenção',
      'SEO avançado',
      'Monitoramento 24/7',
      'Relatórios semanais',
    ],
  },
  {
    slug: 'ecommerce-mensal',
    name: 'Plano E-commerce Mensal',
    type: 'monthly_vip',
    price_cents: 9900,
    price_max_cents: null,
    features: [
      'Tudo do Empresarial',
      'Backup em tempo real',
      'Otimização de conversão',
      'Gestão de produtos (até 20)',
      'Pixel Meta + Analytics',
      'Suporte prioritário',
    ],
  },
];

export const CATALOG_SERVICES: CatalogService[] = [
  {
    slug: 'atualizacao-site',
    name: 'Atualização do site',
    description: 'Atualização de versão, temas e plugins',
    category: 'manutencao',
    price_cents: 2000,
  },
  {
    slug: 'atualizacao-plugins',
    name: 'Atualização de plugins',
    description: 'Atualização segura com backup prévio',
    category: 'manutencao',
    price_cents: 2900,
  },
  {
    slug: 'monitoramento-24-7',
    name: 'Monitoramento 24/7',
    description: 'Monitoramento mensal de uptime',
    category: 'manutencao',
    price_cents: 1900,
  },
  {
    slug: 'correcao-erros',
    name: 'Correção de erros',
    description: 'Debug e correção de bugs no site',
    category: 'manutencao',
    price_cents: 2900,
  },
  {
    slug: 'otimizacao-imagens',
    name: 'Otimização de imagens',
    description: 'Compressão e conversão para WebP',
    category: 'manutencao',
    price_cents: 2900,
  },
  {
    slug: 'troca-textos',
    name: 'Troca de textos',
    description: 'Substituição de textos em até 3 páginas',
    category: 'conteudo',
    price_cents: 1000,
  },
  {
    slug: 'troca-fotos',
    name: 'Troca de fotos',
    description: 'Substituição de imagens em até 3 páginas',
    category: 'conteudo',
    price_cents: 1000,
  },
  {
    slug: 'nova-secao',
    name: 'Nova seção',
    description: 'Criação de seção personalizada',
    category: 'conteudo',
    price_cents: 4900,
  },
  {
    slug: 'nova-pagina',
    name: 'Nova página',
    description: 'Criação de página completa responsiva',
    category: 'conteudo',
    price_cents: 9900,
  },
  {
    slug: 'atualizacao-portfolio',
    name: 'Atualização de portfólio',
    description: 'Inclusão de novos trabalhos/projetos',
    category: 'conteudo',
    price_cents: 2900,
  },
  {
    slug: 'backup-semanal',
    name: 'Backup semanal',
    description: 'Backup automático toda semana',
    category: 'seguranca',
    price_cents: 1900,
  },
  {
    slug: 'backup-diario',
    name: 'Backup diário',
    description: 'Backup automático todos os dias',
    category: 'seguranca',
    price_cents: 2900,
  },
  {
    slug: 'protecao-ataques',
    name: 'Proteção contra ataques',
    description: 'Firewall + proteção anti-DDoS',
    category: 'seguranca',
    price_cents: 2900,
  },
  {
    slug: 'recuperacao-hackeado',
    name: 'Recuperação de site hackeado',
    description: 'Restauração completa com backup limpo',
    category: 'seguranca',
    price_cents: 9900,
  },
  {
    slug: 'otimizacao-velocidade',
    name: 'Otimização de velocidade',
    description: 'Cache, minificação e CDN',
    category: 'performance',
    price_cents: 4900,
  },
  {
    slug: 'compressao-imagens',
    name: 'Compressão de imagens',
    description: 'Redução de peso sem perda de qualidade',
    category: 'performance',
    price_cents: 2900,
  },
  {
    slug: 'limpeza-cache',
    name: 'Limpeza de cache',
    description: 'Limpeza completa de cache do site',
    category: 'performance',
    price_cents: 1000,
  },
  {
    slug: 'revisao-performance',
    name: 'Revisão completa de performance',
    description: 'Auditoria + relatório + otimizações',
    category: 'performance',
    price_cents: 9900,
  },
  {
    slug: 'seo-basico',
    name: 'SEO básico',
    description: 'Otimização on-page e meta tags',
    category: 'marketing',
    price_cents: 4900,
  },
  {
    slug: 'seo-avancado',
    name: 'SEO avançado',
    description: 'SEO técnico + palavras-chave + backlinks',
    category: 'marketing',
    price_cents: 9900,
  },
  {
    slug: 'pixel-meta',
    name: 'Instalação de Pixel Meta',
    description: 'Pixel do Facebook/Instagram',
    category: 'marketing',
    price_cents: 2900,
  },
  {
    slug: 'google-analytics',
    name: 'Instalação Google Analytics',
    description: 'GA4 configurado e integrado',
    category: 'marketing',
    price_cents: 2900,
  },
  {
    slug: 'landing-page',
    name: 'Criação de landing page',
    description: 'Página de conversão otimizada',
    category: 'marketing',
    price_cents: 14900,
  },
  {
    slug: 'criacao-logo',
    name: 'Criação de logo',
    description: 'Logo profissional + 3 variações',
    category: 'avulsos',
    price_cents: 4900,
  },
  {
    slug: 'banner-site',
    name: 'Banner para site',
    description: 'Banner personalizado responsivo',
    category: 'avulsos',
    price_cents: 2900,
  },
  {
    slug: 'config-dominio',
    name: 'Configuração de domínio',
    description: 'Apontamento DNS + SSL',
    category: 'avulsos',
    price_cents: 2900,
  },
  {
    slug: 'config-email',
    name: 'Configuração de e-mail profissional',
    description: 'contato@seudominio.com',
    category: 'avulsos',
    price_cents: 2900,
  },
  {
    slug: 'chatbot',
    name: 'Instalação de chatbot',
    description: 'Chatbot automatizado no site',
    category: 'avulsos',
    price_cents: 4900,
  },
  {
    slug: 'whatsapp-api',
    name: 'Integração WhatsApp API',
    description: 'WhatsApp Business API no site',
    category: 'avulsos',
    price_cents: 9900,
  },
  {
    slug: 'mercado-pago',
    name: 'Integração Mercado Pago',
    description: 'Checkout MP no site',
    category: 'avulsos',
    price_cents: 4900,
  },
  {
    slug: 'infitipay',
    name: 'Integração Infitipay',
    description: 'Checkout Infitipay no site',
    category: 'avulsos',
    price_cents: 4900,
  },
];

export const CUSTOM_AMOUNT_MIN_CENTS = 1; // R$ 0,01
export const CUSTOM_AMOUNT_MAX_CENTS = 5_000_000; // R$ 50.000,00

export function findCatalogItem(ref: string): {
  kind: 'plan' | 'service';
  name: string;
  price_cents: number;
  type: 'site_creation' | 'monthly_vip' | 'service';
} | null {
  const plan = CATALOG_PLANS.find((p) => p.slug === ref);
  if (plan)
    return { kind: 'plan', name: plan.name, price_cents: plan.price_cents, type: plan.type };
  const svc = CATALOG_SERVICES.find((s) => s.slug === ref);
  if (svc)
    return { kind: 'service', name: svc.name, price_cents: svc.price_cents, type: 'service' };
  return null;
}
