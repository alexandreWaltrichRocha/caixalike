import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { formatCurrency, formatRelativeTime } from '@/lib/utils/format';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatusBadge } from '@/components/order/OrderCode';

export default async function DashboardPage() {
  // Confere o admin e lê com service_role (funciona com ADMIN_EMAILS, sem depender do RLS)
  if (await requireAdmin()) redirect('/auth/login');
  const supabase = supabaseAdmin;

  // Buscar estatísticas
  const [
    { count: totalOrders },
    { count: pendingOrders },
    { count: paidOrders },
    { data: recentOrders },
  ] = await Promise.all([
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .in('status', ['paid', 'confirmed']),
    supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(10),
  ]);

  const stats = [
    { label: 'Total de Pedidos', value: totalOrders || 0, color: 'blue', icon: '📋' },
    { label: 'Aguardando Pagamento', value: pendingOrders || 0, color: 'yellow', icon: '⏳' },
    { label: 'Pagos/Confirmados', value: paidOrders || 0, color: 'green', icon: '✅' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-1 text-2xl font-bold">Dashboard</h1>
        <p className="text-muted">Visão geral dos pedidos e pagamentos</p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {stats.map((stat, i) => (
          <Card key={i} variant="elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="mb-1 text-sm text-muted">{stat.label}</p>
                  <p className="text-3xl font-black">{stat.value}</p>
                </div>
                <span className="text-4xl" aria-hidden="true">
                  {stat.icon}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card variant="elevated">
        <CardHeader>
          <CardTitle>Pedidos Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          {recentOrders?.length === 0 ? (
            <p className="py-8 text-center text-muted">Nenhum pedido encontrado</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border text-left text-sm text-muted">
                    <th className="pb-3 pr-4">Código</th>
                    <th className="pb-3 pr-4">Item</th>
                    <th className="pb-3 pr-4">Cliente</th>
                    <th className="pb-3 pr-4">Valor</th>
                    <th className="pb-3 pr-4">Método</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 pr-4">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders?.map((order) => (
                    <tr key={order.id} className="border-b border-border/50 hover:bg-s2/50">
                      <td className="py-3 pr-4 font-mono text-sm">{order.code}</td>
                      <td className="py-3 pr-4">{order.metadata?.item_name || 'Pedido'}</td>
                      <td className="py-3 pr-4">
                        <div className="text-sm">{order.customer_name || '—'}</div>
                        <div className="text-xs text-muted">
                          {order.customer_whatsapp || order.customer_email || '—'}
                        </div>
                      </td>
                      <td className="py-3 pr-4 font-mono text-red">
                        {formatCurrency(order.amount_cents)}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={
                            order.payment_method === 'pix'
                              ? 'badge badge-pix'
                              : 'badge badge-crypto'
                          }
                        >
                          {order.payment_method.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="py-3 pr-4 text-sm text-muted">
                        {formatRelativeTime(order.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
