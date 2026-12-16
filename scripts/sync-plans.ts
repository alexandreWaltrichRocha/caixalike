#!/usr/bin/env tsx
// Script para sincronizar planos/serviços de JSON para Supabase
// Execute: npx tsx scripts/sync-plans.ts

import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Variáveis de ambiente não configuradas');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// Dados canônicos (fonte única da verdade)
const PLANS_DATA = [
  // Criação de sites
  {
    slug: 'comercial',
    name: 'Plano Comercial',
    description: 'Site institucional até 5 páginas',
    type: 'site_creation',
    price_cents: 29900,
    price_max_cents: 49900,
    features: [
      'Site responsivo até 5 páginas',
      'Integração PIX + WhatsApp',
      'Domínio e hospedagem 1º ano',
      'Suporte por 30 dias',
    ],
    sort_order: 1,
  },
  {
    slug: 'corporativo',
    name: 'Plano Corporativo',
    description: 'Site completo até 10 páginas com blog',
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
    sort_order: 2,
  },
  {
    slug: 'empresarial',
    name: 'Plano Empresarial',
    description: 'Site ilimitado com painel admin e agendamento',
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
    sort_order: 3,
  },
  {
    slug: 'ecommerce',
    name: 'Plano E-commerce',
    description: 'Loja virtual completa com checkout e estoque',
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
    sort_order: 4,
  },

  // Planos mensais
  {
    slug: 'basico',
    name: 'Plano Básico',
    description: 'Suporte essencial mensal',
    type: 'monthly_vip',
    price_cents: 2900,
    price_max_cents: null,
    features: [
      'Atualização mensal',
      'Backup semanal',
      'Suporte por e-mail',
      '1 hora de manutenção',
    ],
    sort_order: 1,
  },
  {
    slug: 'profissional',
    name: 'Plano Profissional',
    description: 'Suporte completo com SEO',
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
    sort_order: 2,
  },
  {
    slug: 'empresarial-mensal',
    name: 'Plano Empresarial Mensal',
    description: 'Suporte empresarial 24/7',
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
    sort_order: 3,
  },
  {
    slug: 'ecommerce-mensal',
    name: 'Plano E-commerce Mensal',
    description: 'Gestão completa de loja virtual',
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
    sort_order: 4,
  },
];

const SERVICES_DATA = [
  // Manutenção
  {
    slug: 'atualizacao-site',
    name: 'Atualização do site',
    description: 'Atualização de versão, temas e plugins',
    category: 'manutencao',
    price_cents: 2000,
    sort_order: 1,
  },
  {
    slug: 'atualizacao-plugins',
    name: 'Atualização de plugins',
    description: 'Atualização segura com backup prévio',
    category: 'manutencao',
    price_cents: 2900,
    sort_order: 2,
  },
  {
    slug: 'monitoramento-24-7',
    name: 'Monitoramento 24/7',
    description: 'Monitoramento mensal de uptime',
    category: 'manutencao',
    price_cents: 1900,
    sort_order: 3,
  },
  {
    slug: 'correcao-erros',
    name: 'Correção de erros',
    description: 'Debug e correção de bugs no site',
    category: 'manutencao',
    price_cents: 2900,
    sort_order: 4,
  },
  {
    slug: 'otimizacao-imagens',
    name: 'Otimização de imagens',
    description: 'Compressão e conversão para WebP',
    category: 'manutencao',
    price_cents: 2900,
    sort_order: 5,
  },
  // Conteúdo
  {
    slug: 'troca-textos',
    name: 'Troca de textos',
    description: 'Substituição de textos em até 3 páginas',
    category: 'conteudo',
    price_cents: 1000,
    sort_order: 6,
  },
  {
    slug: 'troca-fotos',
    name: 'Troca de fotos',
    description: 'Substituição de imagens em até 3 páginas',
    category: 'conteudo',
    price_cents: 1000,
    sort_order: 7,
  },
  {
    slug: 'nova-secao',
    name: 'Nova seção',
    description: 'Criação de seção personalizada',
    category: 'conteudo',
    price_cents: 4900,
    sort_order: 8,
  },
  {
    slug: 'nova-pagina',
    name: 'Nova página',
    description: 'Criação de página completa responsiva',
    category: 'conteudo',
    price_cents: 9900,
    sort_order: 9,
  },
  {
    slug: 'atualizacao-portfolio',
    name: 'Atualização de portfólio',
    description: 'Inclusão de novos trabalhos/projetos',
    category: 'conteudo',
    price_cents: 2900,
    sort_order: 10,
  },
  // Segurança
  {
    slug: 'backup-semanal',
    name: 'Backup semanal',
    description: 'Backup automático toda semana',
    category: 'seguranca',
    price_cents: 1900,
    sort_order: 11,
  },
  {
    slug: 'backup-diario',
    name: 'Backup diário',
    description: 'Backup automático todos os dias',
    category: 'seguranca',
    price_cents: 2900,
    sort_order: 12,
  },
  {
    slug: 'protecao-ataques',
    name: 'Proteção contra ataques',
    description: 'Firewall + proteção anti-DDoS',
    category: 'seguranca',
    price_cents: 2900,
    sort_order: 13,
  },
  {
    slug: 'recuperacao-hackeado',
    name: 'Recuperação de site hackeado',
    description: 'Restauração completa com backup limpo',
    category: 'seguranca',
    price_cents: 9900,
    sort_order: 14,
  },
  // Performance
  {
    slug: 'otimizacao-velocidade',
    name: 'Otimização de velocidade',
    description: 'Cache, minificação e CDN',
    category: 'performance',
    price_cents: 4900,
    sort_order: 15,
  },
  {
    slug: 'compressao-imagens',
    name: 'Compressão de imagens',
    description: 'Redução de peso sem perda de qualidade',
    category: 'performance',
    price_cents: 2900,
    sort_order: 16,
  },
  {
    slug: 'limpeza-cache',
    name: 'Limpeza de cache',
    description: 'Limpeza completa de cache do site',
    category: 'performance',
    price_cents: 1000,
    sort_order: 17,
  },
  {
    slug: 'revisao-performance',
    name: 'Revisão completa de performance',
    description: 'Auditoria + relatório + otimizações',
    category: 'performance',
    price_cents: 9900,
    sort_order: 18,
  },
  // Marketing
  {
    slug: 'seo-basico',
    name: 'SEO básico',
    description: 'Otimização on-page e meta tags',
    category: 'marketing',
    price_cents: 4900,
    sort_order: 19,
  },
  {
    slug: 'seo-avancado',
    name: 'SEO avançado',
    description: 'SEO técnico + palavras-chave + backlinks',
    category: 'marketing',
    price_cents: 9900,
    sort_order: 20,
  },
  {
    slug: 'pixel-meta',
    name: 'Instalação de Pixel Meta',
    description: 'Pixel do Facebook/Instagram',
    category: 'marketing',
    price_cents: 2900,
    sort_order: 21,
  },
  {
    slug: 'google-analytics',
    name: 'Instalação Google Analytics',
    description: 'GA4 configurado e integrado',
    category: 'marketing',
    price_cents: 2900,
    sort_order: 22,
  },
  {
    slug: 'landing-page',
    name: 'Criação de landing page',
    description: 'Página de conversão otimizada',
    category: 'marketing',
    price_cents: 14900,
    sort_order: 23,
  },
  // Avulsos
  {
    slug: 'criacao-logo',
    name: 'Criação de logo',
    description: 'Logo profissional + 3 variações',
    category: 'avulsos',
    price_cents: 4900,
    sort_order: 24,
  },
  {
    slug: 'banner-site',
    name: 'Banner para site',
    description: 'Banner personalizado responsivo',
    category: 'avulsos',
    price_cents: 2900,
    sort_order: 25,
  },
  {
    slug: 'config-dominio',
    name: 'Configuração de domínio',
    description: 'Apontamento DNS + SSL',
    category: 'avulsos',
    price_cents: 2900,
    sort_order: 26,
  },
  {
    slug: 'config-email',
    name: 'Configuração de e-mail profissional',
    description: 'contato@seudominio.com',
    category: 'avulsos',
    price_cents: 2900,
    sort_order: 27,
  },
  {
    slug: 'chatbot',
    name: 'Instalação de chatbot',
    description: 'Chatbot automatizado no site',
    category: 'avulsos',
    price_cents: 4900,
    sort_order: 28,
  },
  {
    slug: 'whatsapp-api',
    name: 'Integração WhatsApp API',
    description: 'WhatsApp Business API no site',
    category: 'avulsos',
    price_cents: 9900,
    sort_order: 29,
  },
  {
    slug: 'mercado-pago',
    name: 'Integração Mercado Pago',
    description: 'Checkout MP no site',
    category: 'avulsos',
    price_cents: 4900,
    sort_order: 30,
  },
  {
    slug: 'infitipay',
    name: 'Integração Infitipay',
    description: 'Checkout Infitipay no site',
    category: 'avulsos',
    price_cents: 4900,
    sort_order: 31,
  },
];

async function syncPlans() {
  console.log('🔄 Sincronizando planos...\n');

  for (const plan of PLANS_DATA) {
    const { error } = await supabase.from('plans').upsert(plan, { onConflict: 'slug' });

    if (error) {
      console.error(`  ❌ ${plan.slug}: ${error.message}`);
    } else {
      console.log(`  ✅ ${plan.slug}: ${plan.name}`);
    }
  }
}

async function syncServices() {
  console.log('\n🔄 Sincronizando serviços...\n');

  for (const svc of SERVICES_DATA) {
    const { error } = await supabase.from('services').upsert(svc, { onConflict: 'slug' });

    if (error) {
      console.error(`  ❌ ${svc.slug}: ${error.message}`);
    } else {
      console.log(`  ✅ ${svc.slug}: ${svc.name}`);
    }
  }
}

async function generateJsonFiles() {
  console.log('\n📝 Gerando arquivos JSON para referência...\n');

  const outputDir = join(process.cwd(), 'src', 'data');

  writeFileSync(join(outputDir, 'plans.json'), JSON.stringify(PLANS_DATA, null, 2));
  console.log(`  ✅ ${outputDir}/plans.json`);

  writeFileSync(join(outputDir, 'services.json'), JSON.stringify(SERVICES_DATA, null, 2));
  console.log(`  ✅ ${outputDir}/services.json`);
}

async function main() {
  console.log('🚀 CaixaLike - Sincronização de Dados\n');

  await syncPlans();
  await syncServices();
  await generateJsonFiles();

  console.log('\n✅ Sincronização concluída!');
  console.log('\n💡 Próximos passos:');
  console.log('   1. Verifique no Supabase Dashboard > Table Editor');
  console.log('   2. Rode `npm run db:types` para atualizar tipos TypeScript');
  console.log('   3. Reinicie o servidor de desenvolvimento');
}

main().catch(console.error);
