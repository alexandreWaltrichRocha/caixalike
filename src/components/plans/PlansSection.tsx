'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/utils/format';
import { createClient, isSupabaseBrowserConfigured } from '@/lib/supabase/client';
import { PlansData, PlanCardProps } from './PlansData';

interface PlansSectionProps {
  type: 'creation' | 'monthly';
}

export function PlansSection({ type }: PlansSectionProps) {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  // Dados estáticos como fallback (até o Supabase estar configurado)
  const staticPlans: PlansData[] =
    type === 'creation'
      ? [
          {
            id: 'comercial',
            slug: 'comercial',
            name: 'Plano Comercial',
            description: '',
            type: 'site_creation',
            price_cents: 29900,
            price_max_cents: 49900,
            features: [
              'Site responsivo até 5 páginas',
              'Integração PIX + WhatsApp',
              'Domínio e hospedagem 1º ano',
              'Suporte por 30 dias',
            ],
            is_active: true,
            sort_order: 1,
            created_at: '',
            updated_at: '',
          },
          {
            id: 'corporativo',
            slug: 'corporativo',
            name: 'Plano Corporativo',
            description: '',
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
            is_active: true,
            sort_order: 2,
            created_at: '',
            updated_at: '',
          },
          {
            id: 'empresarial',
            slug: 'empresarial',
            name: 'Plano Empresarial',
            description: '',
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
            is_active: true,
            sort_order: 3,
            created_at: '',
            updated_at: '',
          },
          {
            id: 'ecommerce',
            slug: 'ecommerce',
            name: 'Plano E-commerce',
            description: '',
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
            is_active: true,
            sort_order: 4,
            created_at: '',
            updated_at: '',
          },
        ]
      : [
          {
            id: 'basico',
            slug: 'basico',
            name: 'Plano Básico',
            description: '',
            type: 'monthly_vip',
            price_cents: 2900,
            price_max_cents: null,
            features: [
              'Atualização mensal',
              'Backup semanal',
              'Suporte por e-mail',
              '1 hora de manutenção',
            ],
            is_active: true,
            sort_order: 1,
            created_at: '',
            updated_at: '',
          },
          {
            id: 'profissional',
            slug: 'profissional',
            name: 'Plano Profissional',
            description: '',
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
            is_active: true,
            sort_order: 2,
            created_at: '',
            updated_at: '',
          },
          {
            id: 'empresarial-mensal',
            slug: 'empresarial-mensal',
            name: 'Plano Empresarial Mensal',
            description: '',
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
            is_active: true,
            sort_order: 3,
            created_at: '',
            updated_at: '',
          },
          {
            id: 'ecommerce-mensal',
            slug: 'ecommerce-mensal',
            name: 'Plano E-commerce Mensal',
            description: '',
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
            is_active: true,
            sort_order: 4,
            created_at: '',
            updated_at: '',
          },
        ];

  const [plans, setPlans] = useState<PlansData[]>(staticPlans);
  const [loading] = useState(false);

  // Busca os planos no Supabase; se falhar ou vier vazio, mantém os estáticos
  useEffect(() => {
    let cancelled = false;
    if (!isSupabaseBrowserConfigured()) return; // sem Supabase real: usa o catálogo estático
    async function fetchPlans() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('plans')
          .select('*')
          .eq('type', type === 'creation' ? 'site_creation' : 'monthly_vip')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });

        if (error) throw error;
        if (!cancelled && data && data.length > 0) setPlans(data as PlansData[]);
      } catch {
        // mantém staticPlans
      }
    }
    fetchPlans();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  const handleSelect = (plan: PlansData) => {
    setSelectedPlan(plan.id);
    // Disparar evento customizado para o PaymentBlock ouvir
    window.dispatchEvent(new CustomEvent('plan-selected', { detail: plan }));
  };

  if (loading) {
    return (
      <div className="plans-grid">
        {[1, 2, 3, 4].map((i) => (
          <PlanCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <>
      <span className="section-label">
        {type === 'creation' ? 'Planos de criação' : 'Assinatura mensal'}
      </span>
      <h2 className="section-title">
        {type === 'creation' ? 'Escolha seu plano' : 'Planos VIP CaixaLike'}
      </h2>

      <div
        className="plans-grid"
        role="list"
        aria-label={type === 'creation' ? 'Planos de criação de sites' : 'Planos mensais VIP'}
      >
        {plans.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            selected={selectedPlan === plan.id}
            onSelect={handleSelect}
            type={type}
          />
        ))}
      </div>

      <p className="price-note">
        {type === 'creation'
          ? 'Os valores são a partir do preço inicial de cada plano. O escopo e o valor final são confirmados com você por escrito antes da execução, e o PIX gerado abaixo corresponde ao valor inicial. Veja os '
          : 'A cobrança é mensal e manual: você paga por PIX ou RLUSD a cada ciclo, sem cobrança automática. Cancelamento a qualquer momento. Veja os '}
        <a href="/termos/" className="text-red">
          Termos de Serviço
        </a>
        .
      </p>
    </>
  );
}

const PLAN_ICONS: Record<string, string> = {
  comercial: '🏪',
  corporativo: '🏢',
  empresarial: '🏭',
  ecommerce: '🛒',
  basico: '📦',
  profissional: '🚀',
  'empresarial-mensal': '🏢',
  'ecommerce-mensal': '🛒',
};

function PlanCard({
  plan,
  selected,
  onSelect,
  type,
}: PlanCardProps & { type: 'creation' | 'monthly' }) {
  const isFeatured =
    type === 'creation' ? plan.slug === 'corporativo' : plan.slug === 'profissional';
  const priceLabel = type === 'creation' ? 'valor inicial' : '/mês';

  return (
    <Card
      variant={selected ? 'bordered' : isFeatured ? 'bordered' : 'interactive'}
      className={`${type === 'creation' ? 'plan-card' : 'plano-card'} ${selected ? 'border-red' : isFeatured ? 'border-2 border-red' : ''}`}
      onClick={() => onSelect(plan)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(plan)}
      aria-pressed={selected}
      aria-label={`${plan.name}, ${formatCurrency(plan.price_cents)} ${priceLabel}. Selecionar e pagar.`}
    >
      {isFeatured && (
        <span className="plan-top-badge">
          ⭐ {type === 'creation' ? 'Mais contratado' : 'Mais escolhido'}
        </span>
      )}
      <div className="plan-icon" aria-hidden="true">
        {PLAN_ICONS[plan.slug] ?? '📦'}
      </div>
      <div className="plan-name">{plan.name}</div>
      <div className="plan-range">
        {type === 'creation' && plan.price_max_cents ? (
          <>
            A partir de {formatCurrency(plan.price_cents)}
            <small>· até {formatCurrency(plan.price_max_cents)} conforme o escopo</small>
          </>
        ) : (
          <>
            {formatCurrency(plan.price_cents)}
            {type === 'monthly' && <small>/mês</small>}
          </>
        )}
      </div>
      <ul className="plan-feats" role="list">
        {plan.features.map((feat, i) => (
          <li key={i}>{feat}</li>
        ))}
      </ul>
      <CardFooter className="pt-4">
        <Button
          className="btn-select-plan"
          variant={selected || isFeatured ? 'primary' : 'secondary'}
          fullWidth
          disabled={selected}
          aria-label={`${selected ? 'Selecionado' : 'Contratar e pagar'}: ${plan.name}`}
        >
          {selected ? '✓ Selecionado' : 'Contratar e Pagar'}
        </Button>
      </CardFooter>
    </Card>
  );
}

function PlanCardSkeleton() {
  return (
    <Card variant="interactive" className="animate-pulse">
      <div className="mb-2 h-8 w-3/4 rounded bg-s3" />
      <div className="mb-4 h-4 w-1/2 rounded bg-s3" />
      <div className="mb-4 h-5 w-3/4 rounded bg-s3" />
      <div className="space-y-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-4 rounded bg-s3" />
        ))}
      </div>
      <div className="mt-4 h-10 rounded bg-s3" />
    </Card>
  );
}
