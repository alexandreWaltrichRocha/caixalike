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
    <div className="min-h-screen bg-black flex">
      {/* Sidebar Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside className={clsx(
        'fixed lg:static inset-y-0 left-0 z-50 w-64 bg-s1 border-r border-border flex flex-col transition-transform duration-300',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        <div className="flex items-center justify-between h-16 px-4 border-b border-border">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <span className="text-xl font-black tracking-tight text-white">
              Caixa<span className="text-red">Like</span>
            </span>
            <span className="text-xs font-semibold uppercase tracking-widest text-muted hidden sm:block">
              Admin
            </span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded-btn text-muted hover:text-white hover:bg-s2"
            aria-label="Fechar menu"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Admin navigation">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-btn text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-red/10 text-red border border-red/20'
                    : 'text-muted hover:text-white hover:bg-s2'
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border space-y-1">
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-btn text-sm font-medium text-muted hover:text-white hover:bg-s2 transition-colors"
          >
            <LogOut className="w-5 h-5" aria-hidden="true" />
            Sair
          </button>
          <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-3 py-2.5 rounded-btn text-sm font-medium text-muted hover:text-white hover:bg-s2 transition-colors">
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            Ver Site
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-0 min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-black border-b border-border">
          <div className="flex items-center justify-between h-16 px-6">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-btn text-muted hover:text-white hover:bg-s2"
              aria-label="Abrir menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="flex-1 lg:hidden" />
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted hidden sm:block">Administração</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
