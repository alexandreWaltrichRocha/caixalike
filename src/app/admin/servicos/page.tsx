'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency } from '@/lib/utils/format';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Input';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { toast, showSuccess, showError } from '@/components/ui/Toast';
import { SERVICE_CATEGORIES } from '@/lib/constants';

interface Service {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: string;
  price_cents: number;
  is_active: boolean;
  sort_order: number;
}

export default function ServicosAdminPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<Service | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const categoryOptions = SERVICE_CATEGORIES.map((c) => ({
    value: c.id,
    label: `${c.icon} ${c.label}`,
  }));

  const formData = {
    slug: '',
    name: '',
    description: '',
    category: 'manutencao',
    price_cents: '0',
    is_active: true,
    sort_order: 0,
  };

  const [form, setForm] = useState(formData);

  const fetchServices = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from('services')
      .select('*')
      .order('category')
      .order('sort_order');
    setServices(data || []);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const supabase = createClient();
      const payload = {
        ...form,
        price_cents: parseInt(form.price_cents.toString()),
      };

      if (editingService) {
        await supabase.from('services').update(payload).eq('id', editingService.id);
        showSuccess('Serviço atualizado!');
      } else {
        await supabase.from('services').insert(payload);
        showSuccess('Serviço criado!');
      }
      setEditingService(null);
      setForm(formData);
      setShowCreateModal(false);
      fetchServices();
    } catch (err) {
      showError('Erro ao salvar serviço');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (service: Service) => {
    setEditingService(service);
    setForm({
      slug: service.slug,
      name: service.name,
      description: service.description || '',
      category: service.category,
      price_cents: String(service.price_cents),
      is_active: service.is_active,
      sort_order: service.sort_order,
    });
    setShowCreateModal(true);
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      const supabase = createClient();
      await supabase.from('services').delete().eq('id', deleteConfirm.id);
      showSuccess('Serviço excluído!');
      fetchServices();
    } catch {
      showError('Erro ao excluir serviço');
    } finally {
      setDeleteConfirm(null);
    }
  };

  if (loading) fetchServices();

  const categoryLabel = (cat: string) => SERVICE_CATEGORIES.find((c) => c.id === cat)?.label || cat;
  const categoryIcon = (cat: string) => SERVICE_CATEGORIES.find((c) => c.id === cat)?.icon || '📦';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Serviços Avulsos</h1>
          <p className="text-muted">Gerencie os 31+ serviços por categoria</p>
        </div>
        <Button
          onClick={() => {
            setEditingService(null);
            setForm(formData);
            setShowCreateModal(true);
          }}
        >
          Novo Serviço
        </Button>
      </div>

      {loading ? (
        <Card variant="elevated">
          <CardContent className="py-12 text-center text-muted">Carregando...</CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {SERVICE_CATEGORIES.map((cat) => {
            const catServices = services.filter((s) => s.category === cat.id);
            if (catServices.length === 0) return null;
            return (
              <Card variant="elevated" key={cat.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>
                      {cat.icon} {cat.label} ({catServices.length})
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {catServices.map((service) => (
                      <div
                        key={service.id}
                        className="rounded-btn border border-border p-4 transition-colors hover:bg-s2/50"
                      >
                        <div className="mb-2 flex items-start justify-between">
                          <h4 className="font-bold">{service.name}</h4>
                          <span className="font-mono text-red">
                            {formatCurrency(service.price_cents)}
                          </span>
                        </div>
                        <p className="mb-3 text-sm text-muted">{service.description}</p>
                        <div className="flex gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleEdit(service)}
                            className="flex-1"
                          >
                            Editar
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setDeleteConfirm(service)}
                            className="flex-1"
                          >
                            Excluir
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal Criar/Editar */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setEditingService(null);
          setForm(formData);
        }}
        title={editingService ? 'Editar Serviço' : 'Novo Serviço'}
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
            label="Categoria *"
            value={form.category}
            options={categoryOptions}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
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
              label="Ordem"
              type="number"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowCreateModal(false);
                setEditingService(null);
                setForm(formData);
              }}
            >
              Cancelar
            </Button>
            <Button type="submit" loading={submitting}>
              {editingService ? 'Atualizar' : 'Criar'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Excluir Serviço"
        message={`Tem certeza que deseja excluir "${deleteConfirm?.name}"?`}
        variant="danger"
      />
    </div>
  );
}
