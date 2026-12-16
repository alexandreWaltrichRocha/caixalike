import { createClient } from '@/lib/supabase/server';
import { formatCurrency, formatRelativeTime } from '@/lib/utils/format';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatusBadge } from '@/components/order/OrderCode';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Input';
import Link from 'next/link';

export default async function PedidosPage({
  searchParams,
}: {
  searchParams: { status?: string; page?: string; q?: string };
}) {
  const supabase = await createClient();
  const page = parseInt(searchParams.page || '1');
  const perPage = 20;
  const status = searchParams.status;
  const q = searchParams.q;

  let query = supabase
    .from('orders')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * perPage, page * perPage - 1);

  if (status && status !== 'all') {
    query = query.eq('status', status);
  }
  if (q) {
    query = query.or(`code.ilike.%${q}%,customer_name.ilike.%${q}%,customer_whatsapp.ilike.%${q}%`);
  }

  const { data: orders, count, error } = await query;

  if (error) throw error;

  const totalPages = Math.ceil((count || 0) / perPage);
  const statusOptions = [
    { value: 'all', label: 'Todos' },
    { value: 'pending', label: 'Aguardando' },
    { value: 'paid', label: 'Pagos' },
    { value: 'confirmed', label: 'Confirmados' },
    { value: 'cancelled', label: 'Cancelados' },
    { value: 'refunded', label: 'Estornados' },
    { value: 'expired', label: 'Expirados' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Pedidos</h1>
          <p className="text-muted">Gerencie e acompanhe todos os pedidos</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Input
            placeholder="Buscar por código, nome, WhatsApp..."
            value={q || ''}
            onChange={(e) => {
              const params = new URLSearchParams(searchParams as any);
              params.set('q', e.target.value);
              params.delete('page');
              window.location.search = params.toString();
            }}
            className="max-w-xs"
          />
          <Select
            value={status || 'all'}
            options={statusOptions}
            onChange={(e) => {
              const params = new URLSearchParams(searchParams as any);
              params.set('status', e.target.value);
              params.delete('page');
              window.location.search = params.toString();
            }}
            className="w-48"
          />
        </div>
      </div>

      <Card variant="elevated">
        <CardContent className="pt-6">
          {orders?.length === 0 ? (
            <div className="text-center py-12 text-muted">
              Nenhum pedido encontrado
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-muted border-b border-border">
                      <th className="pb-3 pr-4">Código</th>
                      <th className="pb-3 pr-4">Item</th>
                      <th className="pb-3 pr-4">Cliente</th>
                      <th className="pb-3 pr-4">Valor</th>
                      <th className="pb-3 pr-4">Método</th>
                      <th className="pb-3 pr-4">Status</th>
                      <th className="pb-3 pr-4">Data</th>
                      <th className="pb-3 pr-4">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders?.map(order => (
                      <tr key={order.id} className="border-b border-border/50 hover:bg-s2/50">
                        <td className="py-3 pr-4 font-mono text-sm">
                          <Link href={`/pedido/${order.code}`} target="_blank" className="text-blue hover:underline">
                            {order.code}
                          </Link>
                        </td>
                        <td className="py-3 pr-4">{order.metadata?.item_name || 'Pedido'}</td>
                        <td className="py-3 pr-4">
                          <div className="text-sm">{order.customer_name || '—'}</div>
                          <div className="text-xs text-muted">
                            {order.customer_whatsapp || order.customer_email || '—'}
                          </div>
                        </td>
                        <td className="py-3 pr-4 font-mono text-red">{formatCurrency(order.amount_cents)}</td>
                        <td className="py-3 pr-4">
                          <span className={order.payment_method === 'pix' ? 'badge badge-pix' : 'badge badge-crypto'}>
                            {order.payment_method.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 pr-4"><StatusBadge status={order.status} /></td>
                        <td className="py-3 pr-4 text-sm text-muted">{formatRelativeTime(order.created_at)}</td>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-2">
                            <Link href={`/pedido/${order.code}`} target="_blank" className="btn-ghost btn-sm">
                              Ver
                            </Link>
                            {order.status === 'paid' && (
                              <Button
                                variant="success"
                                size="sm"
                                onClick={() => confirmOrder(order.code)}
                              >
                                Confirmar
                              </Button>
                            )}
                            {order.status === 'pending' && (
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => cancelOrder(order.code)}
                              >
                                Cancelar
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Paginação */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => {
                      const params = new URLSearchParams(searchParams as any);
                      params.set('page', String(page - 1));
                      window.location.search = params.toString();
                    }}
                  >
                    Anterior
                  </Button>
                  <span className="text-sm text-muted">
                    Página {page} de {totalPages} ({count} total)
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => {
                      const params = new URLSearchParams(searchParams as any);
                      params.set('page', String(page + 1));
                      window.location.search = params.toString();
                    }}
                  >
                    Próxima
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

async function confirmOrder(code: string) {
  const res = await fetch('/api/admin/orders/confirm', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  if (res.ok) window.location.reload();
}

async function cancelOrder(code: string) {
  if (!confirm('Cancelar este pedido?')) return;
  const res = await fetch('/api/admin/orders/cancel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  if (res.ok) window.location.reload();
}