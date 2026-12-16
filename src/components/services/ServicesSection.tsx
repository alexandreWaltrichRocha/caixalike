'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency } from '@/lib/utils/format';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SERVICE_CATEGORIES } from '@/lib/constants';

interface ServiceRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: string;
  price_cents: number;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export function ServicesSection() {
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [activeCategory, setActiveCategory] = useState('todos');
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Dados estáticos como fallback (31 serviços)
  const staticServices: ServiceRow[] = [
    // Manutenção
    {
      id: '1',
      slug: 'atualizacao-site',
      name: 'Atualização do site',
      description: 'Atualização de versão, temas e plugins',
      category: 'manutencao',
      price_cents: 2000,
      is_active: true,
      sort_order: 1,
      created_at: '',
    },
    {
      id: '2',
      slug: 'atualizacao-plugins',
      name: 'Atualização de plugins',
      description: 'Atualização segura com backup prévio',
      category: 'manutencao',
      price_cents: 2900,
      is_active: true,
      sort_order: 2,
      created_at: '',
    },
    {
      id: '3',
      slug: 'monitoramento-24-7',
      name: 'Monitoramento 24/7',
      description: 'Monitoramento mensal de uptime',
      category: 'manutencao',
      price_cents: 1900,
      is_active: true,
      sort_order: 3,
      created_at: '',
    },
    {
      id: '4',
      slug: 'correcao-erros',
      name: 'Correção de erros',
      description: 'Debug e correção de bugs no site',
      category: 'manutencao',
      price_cents: 2900,
      is_active: true,
      sort_order: 4,
      created_at: '',
    },
    {
      id: '5',
      slug: 'otimizacao-imagens',
      name: 'Otimização de imagens',
      description: 'Compressão e conversão para WebP',
      category: 'manutencao',
      price_cents: 2900,
      is_active: true,
      sort_order: 5,
      created_at: '',
    },
    // Conteúdo
    {
      id: '6',
      slug: 'troca-textos',
      name: 'Troca de textos',
      description: 'Substituição de textos em até 3 páginas',
      category: 'conteudo',
      price_cents: 1000,
      is_active: true,
      sort_order: 6,
      created_at: '',
    },
    {
      id: '7',
      slug: 'troca-fotos',
      name: 'Troca de fotos',
      description: 'Substituição de imagens em até 3 páginas',
      category: 'conteudo',
      price_cents: 1000,
      is_active: true,
      sort_order: 7,
      created_at: '',
    },
    {
      id: '8',
      slug: 'nova-secao',
      name: 'Nova seção',
      description: 'Criação de seção personalizada',
      category: 'conteudo',
      price_cents: 4900,
      is_active: true,
      sort_order: 8,
      created_at: '',
    },
    {
      id: '9',
      slug: 'nova-pagina',
      name: 'Nova página',
      description: 'Criação de página completa responsiva',
      category: 'conteudo',
      price_cents: 9900,
      is_active: true,
      sort_order: 9,
      created_at: '',
    },
    {
      id: '10',
      slug: 'atualizacao-portfolio',
      name: 'Atualização de portfólio',
      description: 'Inclusão de novos trabalhos/projetos',
      category: 'conteudo',
      price_cents: 2900,
      is_active: true,
      sort_order: 10,
      created_at: '',
    },
    // Segurança
    {
      id: '11',
      slug: 'backup-semanal',
      name: 'Backup semanal',
      description: 'Backup automático toda semana',
      category: 'seguranca',
      price_cents: 1900,
      is_active: true,
      sort_order: 11,
      created_at: '',
    },
    {
      id: '12',
      slug: 'backup-diario',
      name: 'Backup diário',
      description: 'Backup automático todos os dias',
      category: 'seguranca',
      price_cents: 2900,
      is_active: true,
      sort_order: 12,
      created_at: '',
    },
    {
      id: '13',
      slug: 'protecao-ataques',
      name: 'Proteção contra ataques',
      description: 'Firewall + proteção anti-DDoS',
      category: 'seguranca',
      price_cents: 2900,
      is_active: true,
      sort_order: 13,
      created_at: '',
    },
    {
      id: '14',
      slug: 'recuperacao-hackeado',
      name: 'Recuperação de site hackeado',
      description: 'Restauração completa com backup limpo',
      category: 'seguranca',
      price_cents: 9900,
      is_active: true,
      sort_order: 14,
      created_at: '',
    },
    // Performance
    {
      id: '15',
      slug: 'otimizacao-velocidade',
      name: 'Otimização de velocidade',
      description: 'Cache, minificação e CDN',
      category: 'performance',
      price_cents: 4900,
      is_active: true,
      sort_order: 15,
      created_at: '',
    },
    {
      id: '16',
      slug: 'compressao-imagens',
      name: 'Compressão de imagens',
      description: 'Redução de peso sem perda de qualidade',
      category: 'performance',
      price_cents: 2900,
      is_active: true,
      sort_order: 16,
      created_at: '',
    },
    {
      id: '17',
      slug: 'limpeza-cache',
      name: 'Limpeza de cache',
      description: 'Limpeza completa de cache do site',
      category: 'performance',
      price_cents: 1000,
      is_active: true,
      sort_order: 17,
      created_at: '',
    },
    {
      id: '18',
      slug: 'revisao-performance',
      name: 'Revisão completa de performance',
      description: 'Auditoria + relatório + otimizações',
      category: 'performance',
      price_cents: 9900,
      is_active: true,
      sort_order: 18,
      created_at: '',
    },
    // Marketing
    {
      id: '19',
      slug: 'seo-basico',
      name: 'SEO básico',
      description: 'Otimização on-page e meta tags',
      category: 'marketing',
      price_cents: 4900,
      is_active: true,
      sort_order: 19,
      created_at: '',
    },
    {
      id: '20',
      slug: 'seo-avancado',
      name: 'SEO avançado',
      description: 'SEO técnico + palavras-chave + backlinks',
      category: 'marketing',
      price_cents: 9900,
      is_active: true,
      sort_order: 20,
      created_at: '',
    },
    {
      id: '21',
      slug: 'pixel-meta',
      name: 'Instalação de Pixel Meta',
      description: 'Pixel do Facebook/Instagram',
      category: 'marketing',
      price_cents: 2900,
      is_active: true,
      sort_order: 21,
      created_at: '',
    },
    {
      id: '22',
      slug: 'google-analytics',
      name: 'Instalação Google Analytics',
      description: 'GA4 configurado e integrado',
      category: 'marketing',
      price_cents: 2900,
      is_active: true,
      sort_order: 22,
      created_at: '',
    },
    {
      id: '23',
      slug: 'landing-page',
      name: 'Criação de landing page',
      description: 'Página de conversão otimizada',
      category: 'marketing',
      price_cents: 14900,
      is_active: true,
      sort_order: 23,
      created_at: '',
    },
    // Avulsos
    {
      id: '24',
      slug: 'criacao-logo',
      name: 'Criação de logo',
      description: 'Logo profissional + 3 variações',
      category: 'avulsos',
      price_cents: 4900,
      is_active: true,
      sort_order: 24,
      created_at: '',
    },
    {
      id: '25',
      slug: 'banner-site',
      name: 'Banner para site',
      description: 'Banner personalizado responsivo',
      category: 'avulsos',
      price_cents: 2900,
      is_active: true,
      sort_order: 25,
      created_at: '',
    },
    {
      id: '26',
      slug: 'config-dominio',
      name: 'Configuração de domínio',
      description: 'Apontamento DNS + SSL',
      category: 'avulsos',
      price_cents: 2900,
      is_active: true,
      sort_order: 26,
      created_at: '',
    },
    {
      id: '27',
      slug: 'config-email',
      name: 'Configuração de e-mail profissional',
      description: 'contato@seudominio.com',
      category: 'avulsos',
      price_cents: 2900,
      is_active: true,
      sort_order: 27,
      created_at: '',
    },
    {
      id: '28',
      slug: 'chatbot',
      name: 'Instalação de chatbot',
      description: 'Chatbot automatizado no site',
      category: 'avulsos',
      price_cents: 4900,
      is_active: true,
      sort_order: 28,
      created_at: '',
    },
    {
      id: '29',
      slug: 'whatsapp-api',
      name: 'Integração WhatsApp API',
      description: 'WhatsApp Business API no site',
      category: 'avulsos',
      price_cents: 9900,
      is_active: true,
      sort_order: 29,
      created_at: '',
    },
    {
      id: '30',
      slug: 'mercado-pago',
      name: 'Integração Mercado Pago',
      description: 'Checkout MP no site',
      category: 'avulsos',
      price_cents: 4900,
      is_active: true,
      sort_order: 30,
      created_at: '',
    },
    {
      id: '31',
      slug: 'infitipay',
      name: 'Integração Infitipay',
      description: 'Checkout Infitipay no site',
      category: 'avulsos',
      price_cents: 4900,
      is_active: true,
      sort_order: 31,
      created_at: '',
    },
  ];

  useEffect(() => {
    // TODO: Buscar do Supabase quando configurado
    setServices(staticServices);
    setLoading(false);
  }, []);

  const filteredServices =
    activeCategory === 'todos' ? services : services.filter((s) => s.category === activeCategory);

  const handleSelect = (service: ServiceRow) => {
    setSelectedService(service.id);
    window.dispatchEvent(new CustomEvent('service-selected', { detail: service }));
  };

  const categoryIcon = (cat: string) => {
    const found = SERVICE_CATEGORIES.find((c) => c.id === cat);
    return found?.icon || '📦';
  };

  if (loading) {
    return (
      <div className="svc-wrap">
        <table className="svc-table">
          <thead>
            <tr>
              <th scope="col">Serviço</th>
              <th scope="col">Descrição</th>
              <th scope="col">Valor</th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5].map((i) => (
              <TableRowSkeleton key={i} />
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <>
      <div className="tabs" role="group" aria-label="Filtrar serviços por categoria">
        <button
          className={`tab ${activeCategory === 'todos' ? 'active' : ''}`}
          type="button"
          aria-pressed={activeCategory === 'todos'}
          onClick={() => setActiveCategory('todos')}
        >
          Todos
        </button>
        {SERVICE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            className={`tab ${activeCategory === cat.id ? 'active' : ''}`}
            type="button"
            aria-pressed={activeCategory === cat.id}
            onClick={() => setActiveCategory(cat.id)}
          >
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>

      <div className="svc-wrap">
        <table className="svc-table">
          <caption className="sr-only">
            Serviços avulsos e seus valores. Selecione uma linha para gerar o pagamento.
          </caption>
          <thead>
            <tr>
              <th scope="col">Serviço</th>
              <th scope="col">Descrição</th>
              <th scope="col">Valor</th>
            </tr>
          </thead>
          <tbody id="tabela-servicos">
            {filteredServices.map((service) => (
              <tr
                key={service.id}
                data-cat={service.category}
                className={`cursor-pointer transition-colors ${selectedService === service.id ? 'active' : ''} ${service.category}`}
                onClick={() => handleSelect(service)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleSelect(service)}
                tabIndex={0}
                role="button"
                aria-pressed={selectedService === service.id}
                aria-label={`${service.name}, ${formatCurrency(service.price_cents)}. Selecionar e pagar.`}
              >
                <td>
                  <span className="font-medium">{service.name}</span>
                  <span className={`badge ml-2 ${getCategoryBadgeClass(service.category)}`}>
                    {categoryIcon(service.category)} {getCategoryLabel(service.category)}
                  </span>
                </td>
                <td className="text-muted">{service.description}</td>
                <td className="whitespace-nowrap text-right font-mono font-bold tabular-nums text-red">
                  {formatCurrency(service.price_cents)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="price-note">
        Pagamento único por serviço. Escopo e prazo são confirmados pelo WhatsApp após o
        comprovante. Veja os
        <a href="/termos/" className="text-red">
          Termos de Serviço
        </a>
        .
      </p>
    </>
  );
}

function getCategoryBadgeClass(category: string) {
  const classes: Record<string, string> = {
    manutencao: 'bg-blue/10 text-blue border-blue/20',
    conteudo: 'bg-green/10 text-green border-green/20',
    seguranca: 'bg-red/10 text-red border-red/20',
    performance: 'bg-yellow/10 text-yellow border-yellow/20',
    marketing: 'bg-purple/10 text-purple border-purple/20',
    avulsos: 'bg-gray/10 text-gray border-gray/20',
  };
  return classes[category] || 'bg-muted/10 text-muted border-muted/20';
}

function getCategoryLabel(category: string) {
  const labels: Record<string, string> = {
    manutencao: 'Manutenção',
    conteudo: 'Conteúdo',
    seguranca: 'Segurança',
    performance: 'Performance',
    marketing: 'Marketing',
    avulsos: 'Avulsos',
  };
  return labels[category] || category;
}

function TableRowSkeleton() {
  return (
    <tr className="animate-pulse">
      <td className="p-4">
        <div className="h-4 w-3/4 rounded bg-s3" />
      </td>
      <td className="p-4">
        <div className="h-4 w-full rounded bg-s3" />
      </td>
      <td className="p-4">
        <div className="h-6 w-24 rounded bg-s3" />
      </td>
    </tr>
  );
}
