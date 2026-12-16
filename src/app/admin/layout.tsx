'use client';

import { ReactNode, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { LayoutDashboard, ListChecks, Settings, Users, LogOut, ChevronLeft } from 'lucide-react';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/pedidos', label: 'Pedidos', icon: ListChecks },
  { href: '/admin/planos', label: 'Planos', icon: Settings },
  { href: '/admin/servicos', label: 'Serviços', icon: Users },
] as const;

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    await createClient().auth.signOut();
    window.location.href = '/auth/login';
  };

  return (
    <div className="flex min-h-screen bg-black">
      {/* Sidebar Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-s1 transition-transform duration-300 lg:static',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <span className="text-xl font-black tracking-tight text-white">
              Caixa<span className="text-red">Like</span>
            </span>
            <span className="hidden text-xs font-semibold uppercase tracking-widest text-muted sm:block">
              Admin
            </span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-btn p-1 text-muted hover:bg-s2 hover:text-white lg:hidden"
            aria-label="Fechar menu"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'flex items-center gap-3 rounded-btn px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'border border-red/20 bg-red/10 text-red'
                    : 'text-muted hover:bg-s2 hover:text-white'
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-border p-4">
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 rounded-btn px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-s2 hover:text-white"
          >
            <LogOut className="h-5 w-5" aria-hidden="true" />
            Sair
          </button>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-btn px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-s2 hover:text-white"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            Ver Site
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 lg:ml-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-border bg-black">
          <div className="flex h-16 items-center justify-between px-6">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-btn p-2 text-muted hover:bg-s2 hover:text-white lg:hidden"
              aria-label="Abrir menu"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
            <div className="flex-1 lg:hidden" />
            <div className="flex items-center gap-4">
              <span className="hidden text-sm text-muted sm:block">Administração</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
