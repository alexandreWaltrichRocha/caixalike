'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatRelativeTime } from '@/lib/utils/format';
import { Card, CardContent } from '@/components/ui/Card';
import { StatusBadge } from '@/components/order/OrderCode';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import Link from 'next/link';

type OrderRow = {
  id: string;
  code: string;
  customer_name: string | null;
  customer_whatsapp: string | null;
  customer_email: string | null;
  amount_cents: number;
  payment_method: 'pix' | 'rlusd';
  status: 'pending' | 'paid' | 'confirmed' | 'cancelled' | 'refunded' | 'expired';
  metadata: { item_name?: string } | null;
  created_at: string;
};

const perPage = 20;

function PedidosContent() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const page = parseInt(sp.get('page') || '1');
  const status = sp.get('status') || undefined;
  const q = sp.get('q') || undefined;

  const [orders, setOrders] = useState<OrderRow[] | null>(null);
  const [count, setCount] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState(q || '');

  const pushParams = (changes: Record<string, string | null>) => {
    const params = new URLSearchParams(sp.toString());
    Object.entries(changes).forEach(([k, v]) => (v ? params.set(k, v) : params.delete(k)));
    router.push(`${pathname}?${params.toString()}`);
  };

  // Busca com debounce
  useEffect(() => {
    if ((q || '') === search) return;
    const t = setTimeout(() => pushParams({ q: search || null, page: null }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const supabase = createClient();
      let query = supabase
        .from('orders')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range((page - 1) * perPage, page * perPage - 1);

      if (status && status !== 'all') query = query.eq('status', status);
      if (q) {
        const safe = q.replace(/[%,()]/g, ' ');
        query = query.or(
          `code.ilike.%${safe}%,customer_name.ilike.%${safe}%,customer_whatsapp.ilike.%${safe}%`
        );
      }

      const { data, count, error } = await query;
      if (cancelled) return;
      if (error) {
        setLoadError(error.message);
        setOrders([]);
        return;
      }
      setLoadError(null);
      setOrders((data as OrderRow[]) || []);
      setCount(count || 0);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [page, status, q]);

  const totalPages = Math.ceil(count / perPage);
  if (orders === null) {
    return <div className="py-12 text-center text-muted">Carregando pedidos...</div>;
  }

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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Pedidos</h1>
          <p className="text-muted">Gerencie e acompanhe todos os pedidos</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Input
            placeholder="Buscar por código, nome, WhatsApp..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
          <Select
            value={status || 'all'}
            options={statusOptions}
            onChange={(e) =>
              pushParams({ status: e.target.value === 'all' ? null : e.target.value, page: null })
            }
            className="w-48"
          />
        </div>
      </div>

      {loadError && (
        <div
          className="rounded-card border border-red/30 bg-red/10 p-4 text-sm text-red"
          role="alert"
        >
          Erro ao carregar pedidos: {loadError}
        </div>
      )}

      <Card variant="elevated">
        <CardContent className="pt-6">
          {orders.length === 0 ? (
            <div className="py-12 text-center text-muted">Nenhum pedido encontrado</div>
          ) : (
            <>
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
                      <th className="pb-3 pr-4">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id} className="border-b border-border/50 hover:bg-s2/50">
                        <td className="py-3 pr-4 font-mono text-sm">
                          <Link
                            href={`/pedido/${order.code}`}
                            target="_blank"
                            className="text-blue hover:underline"
                          >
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
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/pedido/${order.code}`}
                              target="_blank"
                              className="btn-ghost btn-sm"
                            >
                              Ver
                            </Link>
                            {(order.status === 'paid' || order.status === 'pending') && (
                              <Button
                                variant="success"
                                size="sm"
                                onClick={() => confirmOrder(order.code)}
                              >
                                {order.status === 'pending' ? 'Confirmar recebimento' : 'Confirmar'}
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
                <div className="mt-6 flex items-center justify-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => pushParams({ page: String(page - 1) })}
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
                    onClick={() => pushParams({ page: String(page + 1) })}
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

export default function PedidosPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-muted">Carregando pedidos...</div>}>
      <PedidosContent />
    </Suspense>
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
