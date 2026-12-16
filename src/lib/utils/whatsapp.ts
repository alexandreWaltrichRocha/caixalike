export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleaned = phone.replace(/\D/g, '');
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}

export function buildOrderWhatsAppMessage(params: {
  code: string;
  itemName: string;
  amountCents: number;
  method: 'pix' | 'rlusd';
  rlusdHash?: string;
}): string {
  const { code, itemName, amountCents, method, rlusdHash } = params;
  const formatted = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100);

  const lines = [
    'Olá, CaixaLike! 👋',
    '',
    'Estou enviando o comprovante do meu pedido.',
    '',
    `📋 Pedido: ${code}`,
    `📦 Item: ${itemName}`,
    `💰 Valor: ${formatted}`,
    `💳 Pagamento: ${method.toUpperCase()}${rlusdHash ? ` (hash: ${rlusdHash})` : ''}`,
    '',
    'Segue o comprovante:',
  ];

  return lines.join('\n');
}

export function buildContactWhatsAppMessage(params: {
  name: string;
  whatsapp: string;
  subject: string;
  message: string;
}): string {
  return [
    'Novo contato pelo site 📩',
    '',
    `Nome: ${params.name}`,
    `WhatsApp: ${params.whatsapp}`,
    `Assunto: ${params.subject}`,
    '',
    `Mensagem:`,
    params.message,
  ].join('\n');
}
