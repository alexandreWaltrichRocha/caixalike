'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const navItems = [
  { href: '/', label: 'Início' },
  { href: '/servicos/', label: 'Serviços' },
  { href: '/planos/', label: 'Planos VIP' },
  { href: '/sobre/', label: 'Sobre' },
  { href: '/contato/', label: 'Contato' },
] as const;

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-black">
      <div className="container flex items-center justify-between gap-4 py-3.5">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="CaixaLike - Início">
          <span className="text-xl font-black tracking-tight text-white">
            Caixa<span className="text-red">Like</span>
          </span>
          <span className="hidden text-[10px] font-semibold uppercase tracking-widest text-muted sm:block">
            Portal de Pagamentos
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-2" aria-label="Navegação principal">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={twMerge(
                'rounded-btn px-3 py-1.5 text-xs font-semibold transition-all duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red focus-visible:ring-offset-2 focus-visible:ring-offset-black',
                pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))
                  ? 'border border-border bg-s2 text-white'
                  : 'border border-transparent text-muted hover:border-border hover:bg-s2 hover:text-white'
              )}
              aria-current={
                pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))
                  ? 'page'
                  : undefined
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
