'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

function LoginForm() {
  const params = useSearchParams();
  const next = params.get('next') || '/admin/dashboard';
  const linkError = params.get('error') === 'link';

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(linkError ? 'Link inválido ou expirado. Solicite um novo.' : null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        // Só entra quem já foi cadastrado como admin; não cria contas novas
        shouldCreateUser: false,
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });

    setLoading(false);
    if (error) {
      setError('Não foi possível enviar o link. Confira o e-mail informado.');
      return;
    }
    setSent(true);
  };

  return (
    <main className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-s1 border border-border rounded-card p-8">
        <h1 className="text-2xl font-black tracking-tight text-white mb-1">
          Caixa<span className="text-red">Like</span>
        </h1>
        <p className="text-sm text-muted mb-6">Acesso ao painel administrativo</p>

        {sent ? (
          <div role="status" className="text-sm text-white">
            Enviamos um link de acesso para <strong>{email}</strong>. Abra o e-mail neste mesmo navegador.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="E-mail"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
            />
            {error && (
              <p role="alert" className="text-sm text-red">
                {error}
              </p>
            )}
            <Button type="submit" fullWidth loading={loading}>
              Enviar link de acesso
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
