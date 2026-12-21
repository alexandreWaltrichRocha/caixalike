import { NextRequest, NextResponse } from 'next/server';
import { contactFormSchema } from '@/lib/utils/validation';
import { buildContactWhatsAppMessage, buildWhatsAppUrl } from '@/lib/utils/whatsapp';
import { APP_CONFIG } from '@/lib/constants';

// Impede que o texto digitado no formulário vire HTML no e-mail
const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = contactFormSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Dados inválidos',
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { nome, whatsapp, email, assunto, mensagem } = parsed.data;

    // Enviar por e-mail (Resend)
    let emailSent = false;

    if (process.env.RESEND_API_KEY) {
      try {
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'CaixaLike <contato@caixalike.com.br>',
            to: [APP_CONFIG.contactEmail],
            reply_to: email || undefined,
            subject: `📩 Contato — ${assunto}`,
            html: `
              <h2>Novo contato pelo site</h2>
              <p><strong>Nome:</strong> ${escapeHtml(nome)}</p>
              <p><strong>WhatsApp:</strong> ${escapeHtml(whatsapp)}</p>
              <p><strong>E-mail:</strong> ${escapeHtml(email || 'Não informado')}</p>
              <p><strong>Assunto:</strong> ${escapeHtml(assunto)}</p>
              <hr />
              <p><strong>Mensagem:</strong></p>
              <p>${escapeHtml(mensagem).replace(/\n/g, '<br>')}</p>
            `,
          }),
        });

        if (!response.ok) {
          const error = await response.json();
          console.error('[Resend] Erro:', error);
        } else {
          emailSent = true;
        }
      } catch (emailError) {
        console.error('[Resend] Erro ao enviar e-mail:', emailError);
      }
    }

    // Também enviar notificação para WhatsApp (opcional)
    const whatsappMessage = buildContactWhatsAppMessage({
      name: nome,
      whatsapp,
      subject: assunto,
      message: mensagem,
    });
    const whatsappUrl = buildWhatsAppUrl(APP_CONFIG.whatsapp, whatsappMessage);

    return NextResponse.json({
      success: true,
      emailSent,
      whatsappUrl,
      message: 'Mensagem recebida! Responderemos em até 24h.',
    });
  } catch (error) {
    console.error('[API/contact]', error);
    return NextResponse.json({ error: 'Erro ao processar contato' }, { status: 500 });
  }
}
