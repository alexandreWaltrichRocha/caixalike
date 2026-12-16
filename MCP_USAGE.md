# 🛠️ DevTools MCP - Uso no CaixaLike v2

## Visão Geral

O **Model Context Protocol (MCP)** permite que IAs (Cursor, Claude, Copilot) interajam diretamente com suas ferramentas de desenvolvimento: Supabase, Vercel, Playwright, Browser, GitHub.

## Configuração

### 1. Instalar servidores MCP

```bash
npm i -D @supabase/mcp-server @vercel/mcp-server @playwright/mcp-server @modelcontextprotocol/server-browser @modelcontextprotocol/server-github
```

### 2. Configurar `.mcp.json` (já incluído no projeto)

```json
{
  "mcpServers": {
    "supabase": { ... },
    "vercel": { ... },
    "playwright": { ... },
    "browser": { ... },
    "github": { ... }
  }
}
```

### 3. Variáveis de ambiente necessárias

```bash
SUPABASE_ACCESS_TOKEN=sbp_xxx        # Supabase Dashboard > Account > Tokens
SUPABASE_PROJECT_REF=abc123          # Project Settings > General
VERCEL_TOKEN=vercel_xxx              # Vercel Account > Tokens
GITHUB_TOKEN=ghp_xxx                 # GitHub Settings > Developer settings
PLAYWRIGHT_BROWSER=chromium          # ou firefox/webkit
```

---

## Casos de Uso no CaixaLike

### 🔍 Supabase MCP

```bash
# Via chat do Cursor/Claude:
> "Liste todos os pedidos com status 'paid' nas últimas 24h"
> "Execute a migration 002_add_customer_notes.sql"
> "Mostre o schema da tabela orders"
> "Crie um índice composto em orders(customer_whatsapp, created_at)"
> "Faça backup da tabela plans para JSON"
```

**Comandos úteis:**

- `supabase db diff` - Ver diff de schema
- `supabase db push` - Aplicar migrations
- `supabase gen types` - Gerar tipos TypeScript
- `supabase functions deploy` - Deploy Edge Functions

---

### 🚀 Vercel MCP

```bash
> "Faça deploy da branch main para production"
> "Liste os últimos 10 deploys com status"
> "Mostre logs da function /api/webhooks/mercadopago"
> "Configure a variável MERCADO_PAGO_WEBHOOK_SECRET"
> "Adicione domínio caixalike.com.br"
> "Veja métricas de performance da última semana"
```

---

### 🎭 Playwright MCP

```bash
> "Execute o teste e2e payment-flow.spec.ts"
> "Capture screenshot da página /pedido/CLX6B4MP2G no mobile"
> "Teste o fluxo completo: home → selecionar plano → PIX → WhatsApp"
> "Verifique acessibilidade na página de serviços"
> "Rode testes em chromium, firefox e webkit paralelos"
```

**Comandos úteis:**

```bash
npx playwright test --ui           # Interface visual
npx playwright test --headed       # Ver execução
npx playwright codegen localhost:3000  # Gravar testes
npx playwright show-report         # Ver relatório HTML
```

---

### 🌐 Browser MCP

```bash
> "Abra https://caixalike.com.br/servicos/ e me diga se os filtros funcionam"
> "Navegue até /admin/pedidos e faça login como admin@caixalike.com.br"
> "Preencha o formulário de contato e submeta"
> "Verifique se o JSON-LD está válido na home"
> "Meça Core Web Vitals na página de planos"
```

---

### 🐙 GitHub MCP

```bash
> "Crie uma issue para adicionar webhook EFI"
> "Liste PRs abertos com label 'bug'"
> "Faça merge da PR #42 após CI passar"
> "Crie release v2.1.0 com changelog automático"
> "Configure branch protection para main"
```

---

## Workflows Comuns

### Debug de Webhook Falhando

```bash
1. > "Verifique logs do webhook Mercado Pago nas últimas 1h" (Vercel MCP)
2. > "Mostre pedidos com status 'pending' há mais de 30min" (Supabase MCP)
3. > "Reproduza o pagamento no sandbox e capture network tab" (Browser MCP)
4. > "Rode teste e2e específico do webhook" (Playwright MCP)
```

### Deploy Seguro

```bash
1. > "Rode todos os testes unitários e e2e" (Playwright MCP)
2. > "Verifique se build passa no CI" (GitHub MCP)
3. > "Deploy preview para staging" (Vercel MCP)
5. > "Teste fluxo crítico no preview" (Browser MCP)
6. > "Promova para production" (Vercel MCP)
```

### Investigação de Bug em Produção

```bash
1. > "Busque erro 'PIX timeout' nos logs Vercel última hora"
2. > "Conte pedidos com pix_tx_id null mas status paid"
3. > "Verifique se webhook MP recebeu signature válida"
4. > "Reproduza localmente com mesmo payload"
```

---

## Comandos Rápidos (Alias)

Adicione ao seu `.zshrc` ou `.bashrc`:

```bash
# MCP Servers
alias mcp-supabase="npx @supabase/mcp-server --project-ref=$SUPABASE_PROJECT_REF"
alias mcp-vercel="npx @vercel/mcp-server"
alias mcp-playwright="npx @playwright/mcp-server"
alias mcp-browser="npx @modelcontextprotocol/server-browser --port=9222"
alias mcp-github="npx @modelcontextprotocol/server-github"

# Projeto
alias cl-dev="npm run dev"
alias cl-build="npm run build"
alias cl-test="npm run test"
alias cl-e2e="npm run test:e2e"
alias cl-lint="npm run lint"
alias cl-types="npm run type-check"
alias cl-sync="npx tsx scripts/sync-plans.ts"
alias cl-seed="npx tsx scripts/seed.ts"
alias cl-sitemap="npx tsx scripts/generate-sitemap.ts"

# Deploy
alias cl-deploy-preview="vercel --token=$VERCEL_TOKEN"
alias cl-deploy-prod="vercel --prod --token=$VERCEL_TOKEN"
alias cl-logs="vercel logs --follow --token=$VERCEL_TOKEN"
```

---

## Segurança

⚠️ **NUNCA** commite tokens no `.mcp.json` ou no repo.

- Use variáveis de ambiente (`${VAR}`)
- No Cursor/Claude: configure nas settings do MCP
- Rotacione tokens a cada 90 dias
- Use tokens com escopo mínimo necessário

---

## Troubleshooting

| Problema             | Solução                                           |
| -------------------- | ------------------------------------------------- |
| "Connection refused" | Verificar se porta 9222 livre para browser MCP    |
| "Auth failed"        | Regenerar tokens, verificar escopos               |
| "Timeout"            | Aumentar timeout nas configurações do cliente MCP |
| "Schema out of date" | Rodar `supabase gen types` e `npm run type-check` |

---

## Recursos

- [MCP Spec](https://modelcontextprotocol.io/)
- [Supabase MCP](https://github.com/supabase/mcp-server)
- [Vercel MCP](https://github.com/vercel/mcp-server)
- [Playwright MCP](https://github.com/microsoft/playwright-mcp)
- [Browser MCP](https://github.com/modelcontextprotocol/server-browser)
