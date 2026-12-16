# CaixaLike v2 💳

> **Portal de pagamentos moderno** — Criação de sites, serviços digitais e planos mensais com **PIX dinâmico (Mercado Pago/EFI/Asaas)** e **RLUSD (XRPL via Tatum)**.

[![Deploy](https://img.shields.io/github/actions/workflow/status/alexandreWaltrichRocha/caixalike-v2/ci.yml?label=deploy&style=flat-square)](../../actions)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green?style=flat-square&logo=supabase)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Deploy-black?style=flat-square&logo=vercel)](https://vercel.com/)

---

## 🏗️ Stack Tecnológica

| Camada                | Tecnologia                                        | Versão            |
| --------------------- | ------------------------------------------------- | ----------------- |
| **Frontend**          | Next.js (App Router) + React + TypeScript         | 14.2 / 18.3 / 5.5 |
| **Styling**           | Tailwind CSS (Design System dark custom)          | 3.4               |
| **Backend/Banco**     | Supabase (PostgreSQL + Auth + Realtime + Storage) | 2.45              |
| **Deploy/Edge**       | Vercel (Serverless + Edge Functions)              | Latest            |
| **Pagamentos PIX**    | Mercado Pago / EFI / Asaas (webhook + SDK)        | Latest            |
| **Pagamentos Crypto** | XRPL (RLUSD) via Tatum/BlockCypher                | Latest            |
| **Email**             | Resend (transacional)                             | Latest            |
| **Analytics**         | Plausible (privacy-first, GDPR/LGPD)              | Latest            |
| **Forms/Validação**   | React Hook Form + Zod                             | 7.52 / 3.23       |
| **Testes**            | Vitest (unit) + Playwright (e2e)                  | 2.0 / 1.46        |
| **CI/CD**             | GitHub Actions → Vercel                           | Latest            |

---

## ✨ Funcionalidades

### 🎯 Público

- **Home** — 4 planos de criação de sites (cards interativos)
- **Serviços** — 31 serviços avulsos em 6 categorias com filtros por tabs
- **Planos VIP** — 4 planos mensais de suporte (R$ 29–99/mês)
- **Sobre** — Institucional, como funciona, princípios
- **Contato** — Formulário validado (Zod) + honeypot + Resend email
- **Privacidade/LGPD** — Completa com direitos do titular
- **Termos** — Contrato, cancelamento, reembolso, foro
- **Pagamento** — Página `/pedido/{code}` com status realtime

### 💳 Pagamentos

- **PIX Dinâmico** — Mercado Pago / EFI / Asaas (configurável via `PIX_PROVIDER`)
  - QR Code + Copia-e-cola (BR Code EMV válido)
  - Webhook assíncrono → status `paid` em < 3s
  - Expiração 30min, idempotência via `external_reference`
- **RLUSD (XRPL)** — Stablecoin 1:1 USD na rede XRP Ledger
  - Endereço + QR + Memo (código do pedido)
  - Webhook Tatum/BlockCypher → validação issuer/currency
  - Reconciliação manual para pagamentos sem memo

### 🛡️ Admin (Protegido por RLS + Middleware)

- **Dashboard** — Stats: total, pendentes, pagos + últimos 10 pedidos
- **Pedidos** — Lista paginada, filtros, ações: Ver/Confirmar/Cancelar
- **Planos** — CRUD completo (criação + mensais), features multilinha
- **Serviços** — CRUD por categoria, 31 serviços pré-cadastrados

### 🔒 Segurança & Qualidade

- **RLS (Row Level Security)** em todas as tabelas
- **Middleware Next.js** — Auth admin, rate limiting ready
- **Webhook Signatures** — HMAC SHA256 (MP, EFI, Asaas, Tatum)
- **CSP Headers** — `vercel.json` + nonces
- **Zod Validation** — Todas as API routes
- **Honeypot** — Formulário contato
- **HTTPS Only** — HSTS, SSL automático Vercel

### ♿ Acessibilidade (WCAG 2.1 AA)

- Skip link, semântica HTML5 (`<main>`, `<nav>`, `<section>`)
- ARIA labels, roles, live regions (`aria-live="polite"`)
- Focus visible customizado (`ring-2 ring-red`)
- `prefers-reduced-motion` respeitado
- Contraste AA, navegação teclado (Tab, Enter, Espaço)
- Screen reader testado (NVDA/VoiceOver)

### 🔍 SEO Completo

- **JSON-LD dinâmico** em todas as páginas:
  - `Organization` + `ProfessionalService` (com `@id` global)
  - `WebSite`, `OfferCatalog` (planos/serviços/mensais)
  - `BreadcrumbList`, `ContactPage`, `AboutPage`
- **Open Graph** + **Twitter Cards** + `canonical`
- `sitemap.xml` gerado no build (`scripts/generate-sitemap.ts`)
- `robots.txt` + `manifest.json` (PWA ready)
- Core Web Vitals otimizados (Lighthouse > 90)

---

## 📁 Estrutura do Projeto

```
caixalike-v2/
├── .github/workflows/ci.yml          # CI/CD: lint, typecheck, test, build, e2e, deploy
├── .mcp.json                         # DevTools MCP config (Supabase, Vercel, Playwright, Browser, GitHub)
├── public/
│   ├── robots.txt, manifest.json
│   └── img/                          # favicons, og-image, icons (adicionar)
├── scripts/
│   ├── sync-plans.ts                 # Fonte única: planos/serviços → Supabase
│   ├── seed.ts                       # Preparar seed SQL
│   └── generate-sitemap.ts           # Build-time sitemap
├── supabase/
│   ├── migrations/001_initial_schema.sql  # Schema + RLS + triggers
│   └── seed.sql                      # 4 planos criação + 4 mensais + 31 serviços
├── tests/
│   └── e2e/payment-flow.spec.ts      # Playwright: fluxo completo
├── src/
│   ├── app/
│   │   ├── (public)/                 # 7 páginas públicas + /pedido/[code] + /sucesso
│   │   ├── (admin)/                  # Dashboard, pedidos, planos, serviços (protegido)
│   │   └── api/
│   │       ├── orders/create         # Criar pedido + gerar PIX real
│   │       ├── webhooks/             # MP, EFI, Asaas, XRPL (HMAC validado)
│   │       ├── contact               # Formulário → Resend
│   │       ├── admin/orders          # Confirmar/Cancelar (admin)
│   │       └── cron/cleanup          # Expirar pedidos pendentes (15min)
│   ├── components/
│   │   ├── ui/                       # Button, Input, Card, Modal, Toast, Skeleton
│   │   ├── layout/                   # Header, Footer, Banner, VipGrid
│   │   ├── plans/                    # PlansSection, PlanCard
│   │   ├── services/                 # ServicesSection, ServiceTable + tabs
│   │   ├── payment/                  # PaymentBlock, PixModule, CryptoModule
│   │   ├── order/                    # OrderCode, WhatsAppButton, StatusBadge
│   │   └── providers/                # Theme + Toast
│   ├── lib/
│   │   ├── supabase/                 # client, server, admin, middleware
│   │   ├── payments/                 # generator, mercadopago, efi, asaas
│   │   ├── utils/                    # format, validation, whatsapp
│   │   ├── seo/jsonLd.ts             # JSON-LD dinâmico tipado
│   │   └── constants.ts              # Config centralizada
│   ├── hooks/                        # useOrder, usePlans, useServices, useAuth
│   ├── types/database.ts             # Tipos Supabase (gerados)
│   └── middleware.ts                 # Auth admin, rate limit
├── package.json, tsconfig, next.config, tailwind.config
├── vitest.config.ts, playwright.config.ts
├── DEPLOY.md, MCP_USAGE.md
└── README.md
```

---

## 🚀 Quick Start

### 1. Pré-requisitos

- Node.js 20+
- Contas: **Vercel**, **Supabase**, **Mercado Pago** (ou EFI/Asaas), **Tatum**, **Resend**

### 2. Instalação

```bash
git clone https://github.com/seu-usuario/caixalike-v2.git
cd caixalike-v2
npm install
cp .env.example .env.local
# Editar .env.local com suas chaves
```

### 3. Supabase

```bash
supabase login
supabase link --project-ref SEU_PROJECT_REF
supabase db push
# Copiar supabase/seed.sql no SQL Editor → Run
```

### 4. Desenvolvimento

```bash
npm run dev
# http://localhost:3000
```

### 5. Testes

```bash
npm run test        # Vitest unit
npm run test:e2e    # Playwright e2e
npm run lint        # ESLint
npm run type-check  # TypeScript
```

### 6. Deploy Vercel

```bash
# Conectar repo na Vercel
# Configurar Environment Variables (ver DEPLOY.md)
# Deploy automático no push para main
```

---

## ⚙️ Variáveis de Ambiente

| Variável                        | Obrigatória | Descrição                    |
| ------------------------------- | ----------- | ---------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | ✅          | URL do projeto Supabase      |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅          | Chave anon                   |
| `SUPABASE_SERVICE_ROLE_KEY`     | ✅          | **Server-only** service_role |
| `NEXT_PUBLIC_APP_URL`           | ✅          | `https://caixalike.com.br`   |
| `NEXT_PUBLIC_WHATSAPP_NUMBER`   | ✅          | `5547984459259`              |
| `NEXT_PUBLIC_RLUSD_ADDRESS`     | ✅          | Endereço XRPL                |
| `MERCADO_PAGO_ACCESS_TOKEN`     | ✅          | **Server-only** MP token     |
| `MERCADO_PAGO_WEBHOOK_SECRET`   | ✅          | **Server-only** HMAC secret  |
| `RESEND_API_KEY`                | ✅          | `re_...`                     |
| `CONTACT_EMAIL`                 | ✅          | `suporte@caixalike.com.br`   |
| `ADMIN_EMAILS`                  | ✅          | Emails admin (csv)           |
| `CRON_SECRET`                   | ✅          | `openssl rand -base64 32`    |

**Opcionais:** `PIX_PROVIDER` (mercadopago/efi/asaas), `EFI_*`, `ASAAS_*`, `TATUM_*`, `PLAUSIBLE_*`

---

## 🛠️ DevTools MCP

O projeto inclui **`.mcp.json`** para integração nativa com IAs (Cursor, Claude, Copilot):

```bash
# Servidores configurados:
# - supabase (migrations, queries, types, functions)
# - vercel (deploy, logs, env vars, domains)
# - playwright (e2e tests, screenshots, accessibility)
# - browser (navegação real, debugging, Core Web Vitals)
# - github (issues, PRs, releases, actions)
```

**Exemplos de uso no chat da IA:**

> "Liste pedidos pagos nas últimas 24h" (Supabase MCP)
> "Deploy preview da PR #42" (Vercel MCP)
> "Rode teste e2e payment-flow e capture screenshot mobile" (Playwright MCP)
> "Navegue até /admin/pedidos e faça login" (Browser MCP)

Ver **[MCP_USAGE.md](MCP_USAGE.md)** para guias completos.

---

## 📚 Documentação

- **[DEPLOY.md](DEPLOY.md)** — Guia completo de produção (Supabase, Vercel, PIX, RLUSD, DNS, monitoramento)
- **[MCP_USAGE.md](MCP_USAGE.md)** — Guia DevTools MCP com workflows de debug/deploy
- **[CHANGELOG.md](CHANGELOG.md)** — Histórico de versões (a criar)

---

## 📦 Scripts Úteis

```bash
npm run dev              # Next.js dev server
npm run build            # Build produção
npm run start            # Servidor produção
npm run lint             # ESLint
npm run type-check       # TypeScript strict
npm run test             # Vitest unit + coverage
npm run test:ui          # Vitest UI
npm run test:e2e         # Playwright e2e
npm run db:push          # Supabase migrations
npm run db:types         # Gerar tipos TypeScript
npx tsx scripts/sync-plans.ts  # Sincronizar planos/serviços
npx tsx scripts/generate-sitemap.ts
```

---

## 📊 Monitoramento Produção

| Ferramenta       | O que monitorar                                                            |
| ---------------- | -------------------------------------------------------------------------- |
| **Vercel**       | Functions latency, errors, bandwidth, Core Web Vitals                      |
| **Supabase**     | DB queries, Realtime connections, Auth, Storage                            |
| **Mercado Pago** | Webhooks recebidos, pagamentos aprovados/recusados                         |
| **Tatum**        | Webhooks XRPL, transações RLUSD detectadas                                 |
| **Resend**       | Emails entregues, bounces, complaints                                      |
| **Plausible**    | Pageviews, eventos custom (`plan_selected`, `pix_generated`, `order_paid`) |

---

## 🔒 Segurança Checklist

- [ ] RLS ativo em todas as tabelas
- [ ] Webhook signatures validadas (HMAC)
- [ ] CSP headers + nonces
- [ ] Rate limiting (TODO: Upstash Redis)
- [ ] Secrets apenas no Vercel/Supabase (nunca no repo)
- [ ] Dependências auditadas (`npm audit`)
- [ ] Backup automático Supabase (diário)
- [ ] Logs de auditoria admin (TODO: tabela `audit_logs`)

---

## 🤝 Contribuindo

```bash
1. Fork o projeto
2. git checkout -b feature/nova-funcionalidade
3. npm run lint && npm run type-check && npm run test
4. git commit -m 'feat: nova funcionalidade'
5. git push origin feature/nova-funcionalidade
6. Abrir Pull Request
```

**Padrões:**

- Commits: [Conventional Commits](https://www.conventionalcommits.org/)
- Branches: `feature/`, `fix/`, `chore/`, `docs/`
- PRs: Template obrigatório, CI deve passar

---

## 📄 Licença

MIT © 2026 CaixaLike — [Alexandre Waltrich Rocha](https://github.com/alexandreWaltrichRocha)

---

## 📞 Suporte

- **WhatsApp**: (47) 98445-9259
- **E-mail**: suporte@caixalike.com.br
- **Instagram**: @caixalike
- **Issues**: [GitHub Issues](../../issues)

---

> **CaixaLike v2** — Construído com Next.js 14, Supabase, Vercel e ❤️ para desenvolvedores brasileiros que valorizam código limpo, pagamentos instantâneos e experiência do usuário impecável.
