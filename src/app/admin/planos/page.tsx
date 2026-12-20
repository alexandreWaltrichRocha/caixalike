'use client';

import { useEffect, useState } from 'react';
import { formatCurrency } from '@/lib/utils/format';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Input';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { toast, showSuccess, showError } from '@/components/ui/Toast';
import { PLAN_TYPES } from '@/lib/constants';

async function apiRequest(url: string, init?: RequestInit) {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.error || 'Erro inesperado');
  return json;
}

interface Plan {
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
}

export default function PlanosAdminPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<Plan | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const typeOptions = Object.entries(PLAN_TYPES).map(([key, value]) => ({
    value: key,
    label: `${value.icon} ${value.label}`,
  }));

  const formData = {
    slug: '',
    name: '',
    description: '',
    type: 'site_creation' as Plan['type'],
    price_cents: '0',
    price_max_cents: '',
    features: '',
    is_active: true,
    sort_order: 0,
  };

  const [form, setForm] = useState(formData);

  const fetchPlans = async () => {
    try {
      const json = await apiRequest('/api/admin/plans');
      setPlans(json.items || []);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Erro ao carregar planos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        price_cents: parseInt(form.price_cents.toString()),
        price_max_cents: form.price_max_cents ? parseInt(form.price_max_cents) : null,
        features: form.features
          .split('\n')
          .map((f) => f.trim())
          .filter(Boolean),
      };

      if (editingPlan) {
        await apiRequest('/api/admin/plans', {
          method: 'PATCH',
          body: JSON.stringify({ id: editingPlan.id, ...payload }),
        });
        showSuccess('Plano atualizado!');
      } else {
        await apiRequest('/api/admin/plans', { method: 'POST', body: JSON.stringify(payload) });
        showSuccess('Plano criado!');
      }
      setEditingPlan(null);
      setForm(formData);
      setShowCreateModal(false);
      fetchPlans();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Erro ao salvar plano');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (plan: Plan) => {
    setEditingPlan(plan);
    setForm({
      slug: plan.slug,
      name: plan.name,
      description: plan.description || '',
      type: plan.type,
      price_cents: String(plan.price_cents),
      price_max_cents: plan.price_max_cents ? String(plan.price_max_cents) : '',
      features: plan.features.join('\n'),
      is_active: plan.is_active,
      sort_order: plan.sort_order,
    });
    setShowCreateModal(true);
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await apiRequest(`/api/admin/plans?id=${encodeURIComponent(deleteConfirm.id)}`, {
        method: 'DELETE',
      });
      showSuccess('Plano excluído!');
      fetchPlans();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Erro ao excluir plano');
    } finally {
      setDeleteConfirm(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Planos</h1>
          <p className="text-muted">Gerencie planos de criação e mensais</p>
        </div>
        <Button
          onClick={() => {
            setEditingPlan(null);
            setForm(formData);
            setShowCreateModal(true);
          }}
        >
          Novo Plano
        </Button>
      </div>

      {loading ? (
        <Card variant="elevated">
          <CardContent className="py-12 text-center text-muted">Carregando...</CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card key={plan.id} variant="interactive">
              <CardContent className="pt-6">
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <span
                      className={`badge ${plan.type === 'monthly_vip' ? 'badge-purple' : 'badge-blue'}`}
                    >
                      {PLAN_TYPES[plan.type].label}
                    </span>
                    <h3 className="mt-2 text-lg font-bold">{plan.name}</h3>
                    <p className="text-sm text-muted">{plan.description}</p>
                  </div>
                  <span
                    className={`text-2xl font-black ${plan.is_active ? 'text-green' : 'text-muted'}`}
                  >
                    {formatCurrency(plan.price_cents)}
                    {plan.price_max_cents && (
                      <span className="text-sm font-normal text-muted">
                        {' '}
                        até {formatCurrency(plan.price_max_cents)}
                      </span>
                    )}
                    {plan.type === 'monthly_vip' && (
                      <span className="text-sm font-normal text-muted">/mês</span>
                    )}
                  </span>
                </div>

                <ul className="mb-4 space-y-1 text-sm text-muted">
                  {plan.features.slice(0, 3).map((f, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="text-red">✓</span> {f}
                    </li>
                  ))}
                  {plan.features.length > 3 && (
                    <li className="text-muted">+{plan.features.length - 3} mais</li>
                  )}
                </ul>

                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleEdit(plan)}
                    className="flex-1"
                  >
                    Editar
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteConfirm(plan)}
                    className="flex-1"
                  >
                    Excluir
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal Criar/Editar */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setEditingPlan(null);
          setForm(formData);
        }}
        title={editingPlan ? 'Editar Plano' : 'Novo Plano'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              label="Slug *"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              required
            />
            <Input
              label="Nome *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <Input
            label="Descrição"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <Select
            label="Tipo *"
            value={form.type}
            options={typeOptions}
            onChange={(e) => setForm({ ...form, type: e.target.value as any })}
            required
          />
          <div className="grid gap-4 md:grid-cols-3">
            <Input
              label="Preço (centavos) *"
              type="number"
              value={form.price_cents}
              onChange={(e) => setForm({ ...form, price_cents: e.target.value })}
              required
            />
            <Input
              label="Preço Máx (centavos)"
              type="number"
              value={form.price_max_cents}
              onChange={(e) => setForm({ ...form, price_max_cents: e.target.value })}
            />
            <Input
              label="Ordem"
              type="number"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
            />
          </div>
          <Textarea
            label="Features (uma por linha)"
            value={form.features}
            onChange={(e) => setForm({ ...form, features: e.target.value })}
            rows={5}
          />
          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowCreateModal(false);
                setEditingPlan(null);
                setForm(formData);
              }}
            >
              Cancelar
            </Button>
            <Button type="submit" loading={submitting}>
              {editingPlan ? 'Atualizar' : 'Criar'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirmar Exclusão */}
      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Excluir Plano"
        message={`Tem certeza que deseja excluir "${deleteConfirm?.name}"? Esta ação não pode ser desfeita.`}
        variant="danger"
      />
    </div>
  );
}
