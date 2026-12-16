-- CaixaLike v2 - Seed Data
-- Execute após a migration 001

-- ============================================================
-- PLANOS DE CRIAÇÃO DE SITES
-- ============================================================
insert into plans (slug, name, description, type, price_cents, price_max_cents, features, sort_order) values
('comercial', 'Plano Comercial', 'Site institucional até 5 páginas', 'site_creation', 29900, 49900,
 '["Site responsivo até 5 páginas", "Integração PIX + WhatsApp", "Domínio e hospedagem 1º ano", "Suporte por 30 dias"]', 1),

('corporativo', 'Plano Corporativo', 'Site completo até 10 páginas com blog', 'site_creation', 49900, 89900,
 '["Site completo até 10 páginas", "Blog, catálogo e formulários", "Integração redes sociais", "SEO básico incluído", "Suporte por 60 dias"]', 2),

('empresarial', 'Plano Empresarial', 'Site ilimitado com painel admin e agendamento', 'site_creation', 89900, 149900,
 '["Site ilimitado com painel admin", "Sistema de agendamento online", "Google Analytics integrado", "E-mail corporativo incluso", "Suporte por 90 dias"]', 3),

('ecommerce', 'Plano E-commerce', 'Loja virtual completa com checkout e estoque', 'site_creation', 149900, 499900,
 '["Loja virtual com catálogo ilimitado", "Checkout PIX, cartão e boleto", "Painel de pedidos e estoque", "Integração Correios + transportadoras", "Suporte premium por 6 meses"]', 4);

-- ============================================================
-- PLANOS MENSAIS VIP
-- ============================================================
insert into plans (slug, name, description, type, price_cents, price_max_cents, features, sort_order) values
('basico', 'Plano Básico', 'Suporte essencial mensal', 'monthly_vip', 2900, null,
 '["Atualização mensal", "Backup semanal", "Suporte por e-mail", "1 hora de manutenção"]', 1),

('profissional', 'Plano Profissional', 'Suporte completo com SEO', 'monthly_vip', 4900, null,
 '["Atualização quinzenal", "Backup diário", "Suporte WhatsApp prioritário", "3 horas de manutenção", "SEO básico mensal", "Relatório de performance"]', 2),

('empresarial-mensal', 'Plano Empresarial Mensal', 'Suporte empresarial 24/7', 'monthly_vip', 7900, null,
 '["Atualização semanal", "Backup diário + offsite", "Suporte 24/7 WhatsApp", "6 horas de manutenção", "SEO avançado", "Monitoramento 24/7", "Relatórios semanais"]', 3),

('ecommerce-mensal', 'Plano E-commerce Mensal', 'Gestão completa de loja virtual', 'monthly_vip', 9900, null,
 '["Tudo do Empresarial", "Backup em tempo real", "Otimização de conversão", "Gestão de produtos (até 20)", "Pixel Meta + Analytics", "Suporte prioritário"]', 4);

-- ============================================================
-- SERVIÇOS AVULSOS (31 serviços)
-- ============================================================

-- MANUTENÇÃO
insert into services (slug, name, description, category, price_cents, sort_order) values
('atualizacao-site', 'Atualização do site', 'Atualização de versão, temas e plugins', 'manutencao', 2000, 1),
('atualizacao-plugins', 'Atualização de plugins', 'Atualização segura com backup prévio', 'manutencao', 2900, 2),
('monitoramento-24-7', 'Monitoramento 24/7', 'Monitoramento mensal de uptime', 'manutencao', 1900, 3),
('correcao-erros', 'Correção de erros', 'Debug e correção de bugs no site', 'manutencao', 2900, 4),
('otimizacao-imagens', 'Otimização de imagens', 'Compressão e conversão para WebP', 'manutencao', 2900, 5);

-- CONTEÚDO
insert into services (slug, name, description, category, price_cents, sort_order) values
('troca-textos', 'Troca de textos', 'Substituição de textos em até 3 páginas', 'conteudo', 1000, 6),
('troca-fotos', 'Troca de fotos', 'Substituição de imagens em até 3 páginas', 'conteudo', 1000, 7),
('nova-secao', 'Nova seção', 'Criação de seção personalizada', 'conteudo', 4900, 8),
('nova-pagina', 'Nova página', 'Criação de página completa responsiva', 'conteudo', 9900, 9),
('atualizacao-portfolio', 'Atualização de portfólio', 'Inclusão de novos trabalhos/projetos', 'conteudo', 2900, 10);

-- SEGURANÇA
insert into services (slug, name, description, category, price_cents, sort_order) values
('backup-semanal', 'Backup semanal', 'Backup automático toda semana', 'seguranca', 1900, 11),
('backup-diario', 'Backup diário', 'Backup automático todos os dias', 'seguranca', 2900, 12),
('protecao-ataques', 'Proteção contra ataques', 'Firewall + proteção anti-DDoS', 'seguranca', 2900, 13),
('recuperacao-hackeado', 'Recuperação de site hackeado', 'Restauração completa com backup limpo', 'seguranca', 9900, 14);

-- PERFORMANCE
insert into services (slug, name, description, category, price_cents, sort_order) values
('otimizacao-velocidade', 'Otimização de velocidade', 'Cache, minificação e CDN', 'performance', 4900, 15),
('compressao-imagens', 'Compressão de imagens', 'Redução de peso sem perda de qualidade', 'performance', 2900, 16),
('limpeza-cache', 'Limpeza de cache', 'Limpeza completa de cache do site', 'performance', 1000, 17),
('revisao-performance', 'Revisão completa de performance', 'Auditoria + relatório + otimizações', 'performance', 9900, 18);

-- MARKETING
insert into services (slug, name, description, category, price_cents, sort_order) values
('seo-basico', 'SEO básico', 'Otimização on-page e meta tags', 'marketing', 4900, 19),
('seo-avancado', 'SEO avançado', 'SEO técnico + palavras-chave + backlinks', 'marketing', 9900, 20),
('pixel-meta', 'Instalação de Pixel Meta', 'Pixel do Facebook/Instagram', 'marketing', 2900, 21),
('google-analytics', 'Instalação Google Analytics', 'GA4 configurado e integrado', 'marketing', 2900, 22),
('landing-page', 'Criação de landing page', 'Página de conversão otimizada', 'marketing', 14900, 23);

-- AVULSOS
insert into services (slug, name, description, category, price_cents, sort_order) values
('criacao-logo', 'Criação de logo', 'Logo profissional + 3 variações', 'avulsos', 4900, 24),
('banner-site', 'Banner para site', 'Banner personalizado responsivo', 'avulsos', 2900, 25),
('config-dominio', 'Configuração de domínio', 'Apontamento DNS + SSL', 'avulsos', 2900, 26),
('config-email', 'Configuração de e-mail profissional', 'contato@seudominio.com', 'avulsos', 2900, 27),
('chatbot', 'Instalação de chatbot', 'Chatbot automatizado no site', 'avulsos', 4900, 28),
('whatsapp-api', 'Integração WhatsApp API', 'WhatsApp Business API no site', 'avulsos', 9900, 29),
('mercado-pago', 'Integração Mercado Pago', 'Checkout MP no site', 'avulsos', 4900, 30),
('infitipay', 'Integração Infitipay', 'Checkout Infitipay no site', 'avulsos', 4900, 31);