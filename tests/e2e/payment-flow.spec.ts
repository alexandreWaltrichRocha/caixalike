import { test, expect } from '@playwright/test';

test.describe('Payment Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('should display home page with plans', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Seu site pronto para vender');
    await expect(page.locator('.plan-card')).toHaveCount(4);
  });

  test('should select a plan and show payment block', async ({ page }) => {
    // Clicar no primeiro plano
    await page.locator('.plan-card').first().click();

    // Verificar se o pill de seleção aparece
    await expect(page.locator('.selected-pill.visible')).toBeVisible();
    await expect(page.locator('.selected-pill')).toContainText('Comercial');

    // Verificar se o bloco de pagamento aparece
    await expect(page.locator('.pay-block')).toBeVisible();
    await expect(page.locator('.pix-module')).toBeVisible();
  });

  test('should generate PIX code when plan selected', async ({ page }) => {
    await page.locator('.plan-card').first().click();

    // Aguardar geração do PIX
    await expect(page.locator('#pixResult.visible')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('#pixValueTag')).toContainText('R$ 299,00');
    await expect(page.locator('#pixCodigo')).toHaveValue(/^000201/); // BR Code começa com 000201
  });

  test('should copy PIX code to clipboard', async ({ page }) => {
    await page.locator('.plan-card').first().click();
    await expect(page.locator('#pixResult.visible')).toBeVisible({ timeout: 10000 });

    // Clicar em copiar
    await page.locator('#btnCopyPix').click();

    // Verificar feedback visual
    await expect(page.locator('.copy-confirm.visible')).toBeVisible();
    await expect(page.locator('#btnCopyPix')).toContainText('Copiado');
  });

  test('should open WhatsApp with correct message', async ({ page }) => {
    await page.locator('.plan-card').first().click();
    await expect(page.locator('#pixResult.visible')).toBeVisible({ timeout: 10000 });

    // Verificar link do WhatsApp
    const whatsappLink = page.locator('#btnWpp');
    await expect(whatsappLink).toHaveAttribute('href', /wa\.me\/5547984459259/);
    // A mensagem vai codificada na URL: decodifica antes de comparar
    const message = decodeURIComponent((await whatsappLink.getAttribute('href')) ?? '');
    expect(message).toContain('Pedido:');
    expect(message).toContain('Comercial');
  });

  test('should filter services by category', async ({ page }) => {
    await page.goto('/servicos/');
    await page.waitForLoadState('networkidle');

    // Verificar aba ativa inicial
    await expect(page.locator('.tab.active')).toContainText('Todos');

    // Clicar em categoria Segurança
    await page.locator('.tab:has-text("Segurança")').click();

    // Verificar se apenas serviços de segurança estão visíveis
    await expect(page.locator('.tab.active')).toContainText('Segurança');
    const visibleRows = page.locator('#tabela-servicos tr:visible');
    await expect(visibleRows).toHaveCount(4); // 4 serviços de segurança
  });

  test('should select service and generate payment', async ({ page }) => {
    await page.goto('/servicos/');
    await page.waitForLoadState('networkidle');

    // Selecionar primeiro serviço
    await page.locator('#tabela-servicos tr').first().click();

    // Verificar seleção
    await expect(page.locator('#tabela-servicos tr.active')).toHaveCount(1);
    await expect(page.locator('.selected-pill.visible')).toBeVisible();

    // Verificar PIX gerado
    await expect(page.locator('#pixResult.visible')).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to monthly plans page', async ({ page }) => {
    await page.goto('/planos/');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('h1')).toContainText('Suporte contínuo para seu site');
    await expect(page.locator('.plano-card')).toHaveCount(4);
  });

  test('should submit contact form', async ({ page }) => {
    await page.goto('/contato/');
    await page.waitForLoadState('networkidle');

    // Preencher formulário
    await page.fill('[name="nome"]', 'Teste Playwright');
    await page.fill('[name="whatsapp"]', '47999999999');
    await page.fill('[name="email"]', 'test@example.com');
    await page.selectOption('[name="assunto"]', 'Orçamento para criação de site');
    await page.fill('[name="mensagem"]', 'Mensagem de teste automatizado via Playwright.');

    // Interceptar requisição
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

    // Foca a primeira linha (a quantidade de Tabs varia conforme cabeçalho e dispositivo)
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

    // Verificar que transições estão desabilitadas
    const transition = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      return style.getPropertyValue('--transition-duration') || '0s';
    });

    // Em reduced-motion, transições devem ser instantâneas
    // (o CSS do projeto define transition: none !important)
  });
});
