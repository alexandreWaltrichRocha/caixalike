# 🚀 Guia de Deploy em Produção - CaixaLike v2

## Pré-requisitos

- Conta **Vercel** (hospedagem)
- Conta **Supabase** (banco + auth + realtime + storage)
- Conta **Mercado Pago** / **EFI** / **Asaas** (PIX dinâmico)
- Conta **Tatum** (webhook RLUSD/XRPL)
- Conta **Resend** (emails transacionais)
- Conta **Plausible** (analytics) - opcional
- Domínio próprio configurado

---

## 1. Configurar Supabase

```bash
# 1. Criar projeto no Supabase Dashboard
# 2. Anotar: Project URL, anon key, service_role key, project ref

# 3. Executar migrations
supabase link --project-ref SEU_PROJECT_REF
supabase db push

# 4. Popular dados iniciais
# Copiar conteúdo de supabase/seed.sql no SQL Editor e executar

# 5. Configurar Storage
# Bucket 'receipts' já criado via migration
# Políticas RLS já aplicadas

# 6. Configurar Auth
# Providers: Email (Magic Link), GitHub, Google
# Redirect URLs: https://caixalike.com.br/auth/callback
# Site URL: https://caixalike.com.br
```

---

## 2. Configurar Provedor PIX

### Mercado Pago (Recomendado)

```bash
# 1. Criar app em https://developers.mercadopago.com.br
# 2. Configurar credenciais de produção
# 3. Webhook URL: https://caixalike.com.br/api/webhooks/mercadopago
# 4. Eventos: payment.created, payment.updated
# 5. Gerar Access Token e Webhook Secret
```

### EFI (Gerencianet)

```bash
# 1. Conta homologada na EFI
# 2. Certificado .p12 + senha
# 3. Chave PIX cadastrada na EFI
# 4. Webhook URL: https://caixalike.com.br/api/webhooks/efi
```

### Asaas

```bash
# 1. Conta Asaas com PIX habilitado
# 2. API Key v3
# 3. Webhook URL: https://caixalike.com.br/api/webhooks/asaas
# 4. Evento: PAYMENT_RECEIVED
```

---

## 3. Configurar RLUSD (XRPL)

```bash
# 1. Conta Tatum.io (plano pago para webhooks)
# 2. Criar webhook XRPL:
#    - Network: XRP Ledger Mainnet
#    - Event: Transaction
#    - URL: https://caixalike.com.br/api/webhooks/xrpl
#    - Address: rH5yzozYmmHZdAfHJQwAZyUAJt1uek6gYQ (seu endereço RLUSD)
# 3. Anotar TATUM_API_KEY e TATUM_WEBHOOK_SECRET
```

---

## 4. Configurar Variáveis no Vercel

Acesse **Vercel Dashboard > Project > Settings > Environment Variables**:

### Obrigatórias

| Variável                        | Descrição                                |
| ------------------------------- | ---------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | URL do projeto Supabase                  |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anon do Supabase                   |
| `SUPABASE_SERVICE_ROLE_KEY`     | **Server-only** - service_role key       |
| `NEXT_PUBLIC_APP_URL`           | `https://caixalike.com.br`               |
| `NEXT_PUBLIC_WHATSAPP_NUMBER`   | `5547984459259` (só dígitos)             |
| `NEXT_PUBLIC_RLUSD_ADDRESS`     | `rH5yzozYmmHZdAfHJQwAZyUAJt1uek6gYQ`     |
| `MERCADO_PAGO_ACCESS_TOKEN`     | **Server-only** - Access token MP        |
| `MERCADO_PAGO_WEBHOOK_SECRET`   | **Server-only** - Secret do webhook MP   |
| `RESEND_API_KEY`                | **Server-only** - `re_...`               |
| `CONTACT_EMAIL`                 | `suporte@caixalike.com.br`               |
| `ADMIN_EMAILS`                  | `admin@caixalike.com.br,outro@email.com` |
| `CRON_SECRET`                   | `openssl rand -base64 32`                |

### Opcionais (se usar)

| Variável                         | Descrição                          |
| -------------------------------- | ---------------------------------- |
| `PIX_PROVIDER`                   | `mercadopago` / `efi` / `asaas`    |
| `EFI_CLIENT_ID`                  | Client ID EFI                      |
| `EFI_CLIENT_SECRET`              | Client Secret EFI                  |
| `EFI_PIX_CERT_PATH`              | Caminho do cert .p12 (Vercel Blob) |
| `EFI_PIX_CERT_PASSWORD`          | Senha do certificado               |
| `ASAAS_API_KEY`                  | API Key Asaas v3                   |
| `ASAAS_WEBHOOK_SECRET`           | Secret webhook Asaas               |
| `TATUM_API_KEY`                  | API Key Tatum                      |
| `TATUM_WEBHOOK_SECRET`           | Secret webhook Tatum               |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`   | `caixalike.com.br`                 |
| `NEXT_PUBLIC_PLAUSIBLE_API_HOST` | `https://plausible.io`             |

---

## 5. Deploy no Vercel

```bash
# 1. Conectar repositório GitHub na Vercel
# 2. Framework: Next.js (auto-detect)
# 3. Build Command: `npm run build`
# 4. Output Directory: `.next`
# 5. Install Command: `npm ci`
# 6. Development Command: `npm run dev`

# 7. Configurar Environment Variables (passo 4)
# 8. Deploy!

# 9. Configurar domínio personalizado:
#    - Settings > Domains > Add
#    - caixalike.com.br
#    - DNS: CNAME -> cname.vercel-dns.com
#    - SSL automático (Let's Encrypt)
```

---

## 6. Configurar GitHub Actions

```bash
# 1. Settings > Secrets and variables > Actions
# 2. Adicionar todos os secrets do passo 4 +
# 3. VERCEL_TOKEN (de vercel.com/account/tokens)
# 4. VERCEL_ORG_ID, VERCEL_PROJECT_ID (de vercel inspect)
# 5. CODECOV_TOKEN (opcional)
# 6. GITHUB_TOKEN (auto)
# 7. SUPABASE_ACCESS_TOKEN (de supabase.com/dashboard/account/tokens)
```

---

## 7. Verificação Pós-Deploy

### Checklist Funcional

- [ ] Home carrega com 4 planos
- [ ] Serviços: 31 serviços, 6 categorias, filtros funcionando
- [ ] Planos VIP: 4 planos mensais
- [ ] Clicar plano → gera PIX real (QR + copia-e-cola)
- [ ] Pagar PIX sandbox → webhook recebe → status "paid"
- [ ] Página `/pedido/{code}` mostra status em tempo real
- [ ] RLUSD: endereço exibido, QR code gerado
- [ ] Formulário contato → email recebido
- [ ] Admin: login com email autorizado → dashboard
- [ ] Admin: CRUD planos/serviços/pedidos
- [ ] Cron job: `/api/cron/cleanup` executa a cada 15min

### Checklist Técnico

- [ ] HTTPS + HSTS ativo
- [ ] CSP headers configurados
- [ ] Sitemap.xml acessível
- [ ] Robots.txt correto
- [ ] JSON-LD válido (testar em search.google.com/test/rich-results)
- [ ] Lighthouse > 90 (Performance, A11y, Best Practices, SEO)
- [ ] Webhooks respondem 200 em < 5s
- [ ] Rate limiting ativo (monitorar logs)

---

## 8. Monitoramento

### Vercel

- Analytics > Functions > Monitorar latência e erros
- Logs > Filtrar por `/api/webhooks/`

### Supabase

- Dashboard > Logs > Database > Filtrar por `orders`
- Realtime > Verificar canais `order:*`
- Auth > Usuários admin

### Externos

- Mercado Pago > Atividade > Webhooks
- Tatum > Webhooks > Logs
- Resend > Logs > Emails enviados
- Plausible > Dashboard > Eventos customizados

---

## 9. Rollback Rápido

```bash
# Vercel CLI
vercel rollback [deployment-url] --token=$VERCEL_TOKEN

# Ou no Dashboard: Deployments > ... > Promote to Production
```

---

## 10. Suporte e Escala

| Componente        | Limite Atual | Escala          |
| ----------------- | ------------ | --------------- |
| Vercel Functions  | 100GB-h/mês  | Pro Plan        |
| Supabase DB       | 500MB        | Pro Plan (8GB+) |
| Supabase Realtime | 200 conexões | Pro Plan        |
| Mercado Pago      | Ilimitado    | -               |
| Tatum Webhooks    | 1000/mês     | Plano pago      |
| Resend            | 3000/mês     | Plano pago      |

---

## 📞 Contatos de Emergência

- **Vercel Support**: https://vercel.com/support
- **Supabase Support**: https://supabase.com/support
- **Mercado Pago Dev**: https://developers.mercadopago.com.br/support
- **Tatum Support**: https://tatum.io/support

---

_Última atualização: Dezembro 2026_


## RLUSD (XRPL): como o pagamento é conferido

1. Cada pedido RLUSD recebe um **Destination Tag** único (coluna `rlusd_dest_tag`) e a quantidade exata de RLUSD.
2. O cliente envia pela carteira (ex.: Xaman) para `NEXT_PUBLIC_RLUSD_ADDRESS`, preenchendo o Destination Tag.
3. A tela do pedido chama `POST /api/orders/[code]/rlusd-check` a cada ~10 s. O servidor consulta a XRPL
   (`account_tx`), valida que é RLUSD do **emissor oficial** (`rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De`), `tesSUCCESS`,
   validado, valor entregue ≥ esperado, e só então marca o pedido como `paid`.
4. `GET /api/cron/xrpl-reconcile` (diário, `CRON_SECRET`) concilia pagamentos feitos com a página fechada ou após o prazo.
5. `POST /api/webhooks/xrpl` é opcional: usa só o hash recebido e revalida na blockchain.
6. O admin continua podendo confirmar manualmente em `/admin/pedidos`.

### Ordem de publicação

1. Rodar `supabase/migrations/003_rlusd_flow.sql` no Supabase (SQL Editor).
2. Publicar o código na Vercel.
3. Conferir que `CRON_SECRET` existe como Secret (os crons da Vercel o enviam sozinhos).

> Atenção: apague `supabase/migrations/002_initial_schema.sql` (é cópia idêntica da 001) antes de usar `supabase db push`.
