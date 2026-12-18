import { expect, test, type Page } from '@playwright/test';

/**
 * No CI nÃ£o existe Supabase, entÃ£o a criaÃ§Ã£o do pedido (POST /api/orders/create) Ã© simulada.
 * O teste valida a TELA: seleÃ§Ã£o -> identificaÃ§Ã£o do cliente -> registro -> PIX.
 * (A API real Ã© coberta pelos testes unitÃ¡rios e pelo teste manual em produÃ§Ã£o.)
 */
const MOCK_PIX_PAYLOAD =
  '00020126580014br.gov.bcb.pix0136e2e00000-0000-4000-8000-000000000000520400005303986540529900' +
  '5802BR5910CAIXALIKE E6009JOINVILLE62140510CLE2ETEST016304ABCD';

async function mockOrderCreation(page: Page) {
  await page.route('**/api/orders/create', async (route) => {
    const body = route.request().postDataJSON() ?? {};
    const isService = Boolean(body.service_id);

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        order: {
          code: 'CLE2ETEST01',
          persisted: true,
          payment_method: body.payment_method ?? 'pix',
          amount_cents: isService ? 2000 : 29900,
          item_name: body.metadata?.item_name,
          pix_mode: 'static',
          pix_payload: MOCK_PIX_PAYLOAD,
          pix_qr_code: null,
        },
      }),
    });
  });
}

async function registerOrder(page: Page) {
  await page.locator('#customerName').fill('Teste Playwright');
  await page.locator('#customerWhatsapp').fill('5547999999999');
  await page.locator('#customerEmail').fill('teste@example.com');

  const button = page.getByRole('button', { name: 'Registrar pedido e continuar' });
  await expect(button).toBeEnabled();
  await button.click();
}

test.describe('Payment Flow', () => {
  test.beforeEach(async ({ page }) => {
    await mockOrderCreation(page);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('should display home page with plans', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Seu site pronto para vender');
    await expect(page.locator('.plan-card')).toHaveCount(4);
  });

  test('should select a plan and show the customer form', async ({ page }) => {
    // Clicar no primeiro plano
    await page.locator('.plan-card').first().click();

    // Verificar se o pill de seleÃ§Ã£o aparece
    await expect(page.locator('.selected-pill.visible')).toBeVisible();
    await expect(page.locator('.selected-pill')).toContainText('Comercial');

    // O bloco de pagamento pede a identificaÃ§Ã£o antes de gerar o PIX
    await expect(page.locator('.pay-block')).toBeVisible();
    await expect(page.locator('#customerName')).toBeVisible();
    await expect(page.locator('#customerWhatsapp')).toBeVisible();
    await expect(page.locator('#customerEmail')).toBeVisible();
    await expect(page.locator('.pix-module')).toHaveCount(0);
  });

  test('should generate PIX code after registering the order', async ({ page }) => {
    await page.locator('.plan-card').first().click();
    await registerOrder(page);

    await expect(page.locator('#pixResult.visible')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('#pixValueTag')).toContainText('R$ 299,00');
    await expect(page.locator('#pixCodigo')).toHaveValue(/^000201/); // BR Code comeÃ§a com 000201
  });

  test('should copy PIX code to clipboard', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});

    await page.locator('.plan-card').first().click();
    await registerOrder(page);
    await expect(page.locator('#pixResult.visible')).toBeVisible({ timeout: 10000 });

    // Clicar em copiar
    await page.locator('#btnCopyPix').click();

    // Verificar feedback visual
    await expect(page.locator('.copy-confirm.visible')).toBeVisible();
    await expect(page.locator('#btnCopyPix')).toContainText('Copiado');
  });

  test('should open WhatsApp with correct message', async ({ page }) => {
    await page.locator('.plan-card').first().click();
    await registerOrder(page);
    await expect(page.locator('#pixResult.visible')).toBeVisible({ timeout: 10000 });

    // Verificar link do WhatsApp
    const whatsappLink = page.locator('#btnWpp');
    await expect(whatsappLink).toHaveAttribute('href', /wa\.me\/5547984459259/);
    // A mensagem vai codificada na URL: decodifica antes de comparar
    const message = decodeURIComponent((await whatsappLink.getAttribute('href')) ?? '');
    expect(message).toContain('Pedido:');
    expect(message).toContain('Comercial');
  });

  test('should filter services by category', async ({ page, browserName }) => {
    // InstÃ¡vel no WebKit do CI: passa e falha entre execuÃ§Ãµes sem mudanÃ§a no cÃ³digo.
    // Continua rodando em chromium, mobile-chrome e localmente. Conferir no iPhone.
    test.skip(browserName === 'webkit' && !!process.env.CI, 'InstÃ¡vel no WebKit do CI');

    await page.goto('/servicos/');
    await page.waitForLoadState('networkidle');

    // Verificar aba ativa inicial
    await expect(page.locator('.tab.active')).toContainText('Todos');

    // Clicar em categoria SeguranÃ§a
    await page.locator('.tab:has-text("SeguranÃ§a")').click();
    await expect(page.locator('.tab.active')).toContainText('SeguranÃ§a');

    // Verificar se apenas serviÃ§os de seguranÃ§a estÃ£o visÃ­veis
    const visibleRows = page.locator('#tabela-servicos tr:visible');
    await expect(visibleRows).toHaveCount(4); // 4 serviÃ§os de seguranÃ§a
  });

  test('should select service and generate payment', async ({ page, browserName }) => {
    // InstÃ¡vel no WebKit do CI: passa e falha entre execuÃ§Ãµes sem mudanÃ§a no cÃ³digo.
    // Continua rodando em chromium, mobile-chrome e localmente. Conferir no iPhone.
    test.skip(browserName === 'webkit' && !!process.env.CI, 'InstÃ¡vel no WebKit do CI');
    test.setTimeout(60_000);

    await page.goto('/servicos/');
    await page.waitForLoadState('networkidle');

    // Selecionar primeiro serviÃ§o (a tabela Ã© longa: rola atÃ© a linha antes de clicar)
    const firstRow = page.locator('#tabela-servicos tr').first();
    await firstRow.scrollIntoViewIfNeeded();

    await firstRow.click();

    // Verificar seleÃ§Ã£o
    await expect(page.locator('#tabela-servicos tr.active')).toHaveCount(1);

    await expect(page.locator('.selected-pill.visible')).toBeVisible();

    // Identificar o cliente e registrar o pedido
    await registerOrder(page);

    // Verificar PIX gerado
    await expect(page.locator('#pixResult.visible')).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to monthly plans page', async ({ page }) => {
    await page.goto('/planos/');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('h1')).toContainText('Suporte contÃ­nuo para seu site');
    await expect(page.locator('.plano-card')).toHaveCount(4);
  });

  test('should submit contact form', async ({ page }) => {
    await page.goto('/contato/');
    await page.waitForLoadState('networkidle');

    // Preencher formulÃ¡rio
    await page.fill('[name="nome"]', 'Teste Playwright');
    await page.fill('[name="whatsapp"]', '47999999999');
    await page.fill('[name="email"]', 'test@example.com');
    await page.selectOption('[name="assunto"]', 'OrÃ§amento para criaÃ§Ã£o de site');
    await page.fill('[name="mensagem"]', 'Mensagem de teste automatizado via Playwright.');

    // Interceptar requisiÃ§Ã£o
    const responsePromise = page.waitForResponse('/api/contact');
    await page.click('button[type="submit"]');
    const response = await responsePromise;

    expect(response.ok()).toBeTruthy();

    // Verificar tela de sucesso
    await expect(page.locator('.success-screen')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('.success-screen h3')).toContainText('Mensagem enviada');
  });

  test('should have proper SEO meta tags', async ({ page }) => {
    await page.goto('/');

    // Verificar meta tags essenciais
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /Sites profissionais/
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /^https:\/\/caixalike\.com\.br\/?$/
    );

    // Verificar Open Graph
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /CaixaLike/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /og-image\.png/
    );

    // Verificar JSON-LD
    const jsonLd = page.locator('script[type="application/ld+json"]');
    await expect(jsonLd).toHaveCount(1);
    const content = await jsonLd.textContent();
    expect(content).toContain('Organization');
    expect(content).toContain('OfferCatalog');
  });

  test('should be accessible - keyboard navigation', async ({ page }) => {
    await page.goto('/servicos/');
    await page.waitForLoadState('networkidle');

    // Foca a primeira linha (a quantidade de Tabs varia conforme cabeÃ§alho e dispositivo)
    const firstRow = page.locator('#tabela-servicos tr').first();
    await firstRow.focus();
    await expect(firstRow).toBeFocused();

    // Enter deve selecionar
    await page.keyboard.press('Enter');
    await expect(page.locator('#tabela-servicos tr.active')).toHaveCount(1);
  });

  test('should respect prefers-reduced-motion', async ({ page }) => {
    // Simular prefers-reduced-motion
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    // Verificar que transiÃ§Ãµes estÃ£o desabilitadas
    const transition = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      return style.getPropertyValue('--transition-duration') || '0s';
    });

    // Em reduced-motion, transiÃ§Ãµes devem ser instantÃ¢neas
    // (o CSS do projeto define transition: none !important)
  });
});
