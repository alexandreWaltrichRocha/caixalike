export interface ServiceRow {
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
