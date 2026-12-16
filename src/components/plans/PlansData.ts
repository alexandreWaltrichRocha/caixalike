export interface PlansData {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  type: 'site_creation' | 'monthly_vip' | 'service';
  price_cents: number;
  price_max_cents: number | null;
  features: string[];
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface PlanCardProps {
  plan: PlansData;
  selected: boolean;
  onSelect: (plan: PlansData) => void;
}
