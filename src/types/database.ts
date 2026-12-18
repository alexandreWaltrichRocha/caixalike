// Tipos do banco - será sobrescrito por `npm run db:types`
// Execute: supabase gen types typescript --project-id $SUPABASE_PROJECT_REF > src/types/database.ts

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      plans: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          type: 'site_creation' | 'monthly_vip' | 'service';
          price_cents: number;
          price_max_cents: number | null;
          features: Json;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database['public']['Tables']['plans']['Row'],
          'id' | 'created_at' | 'updated_at'
        >;
        Update: Partial<Database['public']['Tables']['plans']['Insert']>;
      };
      services: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          category: string;
          price_cents: number;
          is_active: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['services']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['services']['Insert']>;
      };
      orders: {
        Row: {
          id: string;
          code: string;
          customer_name: string | null;
          customer_whatsapp: string | null;
          customer_email: string | null;
          plan_id: string | null;
          service_id: string | null;
          type: 'site_creation' | 'monthly_vip' | 'service';
          amount_cents: number;
          payment_method: 'pix' | 'rlusd';
          status: 'pending' | 'paid' | 'confirmed' | 'cancelled' | 'refunded' | 'expired';
          pix_tx_id: string | null;
          pix_qr_code: string | null;
          pix_payload: string | null;
          rlusd_tx_hash: string | null;
          rlusd_address: string | null;
          rlusd_dest_tag: number | null;
          rlusd_checked_at: string | null;
          metadata: Json;
          confirmed_at: string | null;
          paid_at: string | null;
          expires_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database['public']['Tables']['orders']['Row'],
          'id' | 'created_at' | 'updated_at'
        >;
        Update: Partial<Database['public']['Tables']['orders']['Insert']>;
      };
    };
    Enums: {
      order_status: 'pending' | 'paid' | 'confirmed' | 'cancelled' | 'refunded' | 'expired';
      payment_method: 'pix' | 'rlusd';
      plan_type: 'site_creation' | 'monthly_vip' | 'service';
    };
  };
}

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type InsertTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];
export type UpdateTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T];
