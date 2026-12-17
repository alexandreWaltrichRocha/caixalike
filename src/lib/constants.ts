import { getSiteUrl } from '@/lib/site-url';

export const APP_CONFIG = {
  name: 'CaixaLike',
  tagline: 'Portal de Pagamentos',
  url: getSiteUrl(),
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '5547984459259',
  rlusdAddress: process.env.NEXT_PUBLIC_RLUSD_ADDRESS || 'rH5yzozYmmHZdAfHJQwAZyUAJt1uek6gYQ',
  contactEmail: process.env.CONTACT_EMAIL || 'suporte@caixalike.com.br',
  instagram: 'https://www.instagram.com/caixalike/',
};

export const PLAN_TYPES = {
  site_creation: { label: 'Criação de Sites', icon: '🌐' },
  monthly_vip: { label: 'Planos Mensais VIP', icon: '⭐' },
  service: { label: 'Serviços Avulsos', icon: '🛠️' },
} as const;

export const ORDER_STATUS = {
  pending: { label: 'Aguardando Pagamento', color: 'yellow', icon: '⏳' },
  paid: { label: 'Pago', color: 'green', icon: '✅' },
  confirmed: { label: 'Confirmado', color: 'blue', icon: '🎉' },
  cancelled: { label: 'Cancelado', color: 'red', icon: '❌' },
  refunded: { label: 'Estornado', color: 'purple', icon: '↩️' },
  expired: { label: 'Expirado', color: 'gray', icon: '⏰' },
} as const;

export const PAYMENT_METHODS = {
  pix: { label: 'PIX', icon: '📱', color: 'green' },
  rlusd: { label: 'RLUSD (XRPL)', icon: '🪙', color: 'purple' },
} as const;

export const SERVICE_CATEGORIES = [
  { id: 'manutencao', label: 'Manutenção', icon: '🔧' },
  { id: 'conteudo', label: 'Conteúdo', icon: '📝' },
  { id: 'seguranca', label: 'Segurança', icon: '🛡️' },
  { id: 'performance', label: 'Performance', icon: '⚡' },
  { id: 'marketing', label: 'Marketing', icon: '📈' },
  { id: 'avulsos', label: 'Avulsos', icon: '🎯' },
] as const;

export const PIX_EXPIRATION_MINUTES = 30;
export const RLUSD_EXPIRATION_MINUTES = 60;
export const ORDER_CODE_PREFIX = 'CL';
export const ORDER_CODE_LENGTH = 8;
export const ORDER_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Base32 sem ambíguos
