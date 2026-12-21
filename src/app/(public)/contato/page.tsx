'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { contactFormSchema, type ContactFormInput } from '@/lib/utils/validation';
import { buildContactWhatsAppMessage, buildWhatsAppUrl } from '@/lib/utils/whatsapp';
import { showSuccess, showError } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, Select } from '@/components/ui/Input';

const assuntoOptions = [
  { value: '', label: 'Selecione' },
  { value: 'Orçamento para criação de site', label: 'Orçamento para criação de site' },
  { value: 'Contratar serviço avulso', label: 'Contratar serviço avulso' },
  { value: 'Assinar plano mensal', label: 'Assinar plano mensal' },
  { value: 'Parceria CaixaLike', label: 'Parceria CaixaLike' },
  { value: 'Suporte técnico', label: 'Suporte técnico' },
  { value: 'Outro', label: 'Outro' },
];

function maskPhone(value: string) {
  const v = value.replace(/\D/g, '').substring(0, 11);
  if (v.length >= 7) return `(${v.substring(0, 2)}) ${v.substring(2, 7)}-${v.substring(7)}`;
  if (v.length > 2) return `(${v.substring(0, 2)}) ${v.substring(2)}`;
  return v;
}

export default function ContatoPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [emailFailed, setEmailFailed] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormInput>({
    resolver: zodResolver(contactFormSchema),
    mode: 'onBlur',
  });

  const onSubmit = async (data: ContactFormInput) => {
    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Falha no envio');
      setEmailFailed(result.emailSent === false);

      setSubmitted(true);
      showSuccess('Mensagem enviada!', 'Responderemos em até 24h pelo WhatsApp.');
      reset();
    } catch (err) {
      showError('Erro ao enviar', 'Tente novamente ou fale direto pelo WhatsApp.');
      console.error('[Contato]', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppClick = (data: ContactFormInput) => {
    const message = buildContactWhatsAppMessage({
      name: data.nome,
      whatsapp: data.whatsapp,
      subject: data.assunto,
      message: data.mensagem,
    });
    window.open(buildWhatsAppUrl('5547984459259', message), '_blank', 'noopener,noreferrer');
  };

  if (submitted) {
    return (
      <>
        <section className="hero" style={{ paddingBottom: '24px' }}>
          <div className="container">
            <span className="hero-badge">Fale Conosco</span>
            <h1 className="hero-title">
              Vamos <span className="text-red">conversar?</span>
            </h1>
            <p className="hero-text">
              Tire dúvidas, solicite orçamentos ou entre para a rede de parceiros CaixaLike.
            </p>
          </div>
        </section>

        <main id="conteudo" className="container">
          <div className="success-screen" role="status" tabIndex={-1}>
            <div className="success-icon">✅</div>
            <h3>Mensagem enviada!</h3>
            <p>Recebemos seu contato e responderemos em até 24h pelo WhatsApp.</p>
            {emailFailed && (
              <p style={{ marginTop: '12px' }}>
                O aviso por e-mail pode atrasar. Para ser mais rápido, fale também pelo WhatsApp.
              </p>
            )}
            <div className="success-btns">
              <a
                href="https://wa.me/5547984459259"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-wpp"
              >
                💬 Falar pelo WhatsApp
              </a>
            </div>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setEmailFailed(false);
              }}
              className="btn-outline"
              style={{ marginTop: '16px' }}
            >
              Enviar outra mensagem
            </button>
          </div>

          <section aria-labelledby="canais-diretos">
            <span className="section-label" id="canais-diretos">
              Canais diretos
            </span>
            <div className="vip-grid">
              <a
                href="https://wa.me/5547984459259"
                target="_blank"
                rel="noopener noreferrer"
                className="vip-card wpp"
              >
                <div className="vip-icon">💬</div>
                <div className="vip-title">WhatsApp</div>
                <div className="vip-desc">(47) 98445-9259</div>
              </a>
              <a
                href="https://www.instagram.com/caixalike/"
                target="_blank"
                rel="noopener noreferrer"
                className="vip-card ig"
              >
                <div className="vip-icon">📸</div>
                <div className="vip-title">Instagram</div>
                <div className="vip-desc">@caixalike</div>
              </a>
            </div>
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      <section className="hero" style={{ paddingBottom: '24px' }}>
        <div className="container">
          <span className="hero-badge">Fale Conosco</span>
          <h1 className="hero-title">
            Vamos <span className="text-red">conversar?</span>
          </h1>
          <p className="hero-text">
            Tire dúvidas, solicite orçamentos ou entre para a rede de parceiros CaixaLike.
          </p>
        </div>
      </section>

      <main id="conteudo" className="container">
        <form onSubmit={handleSubmit(onSubmit)} className="form-card" noValidate>
          <h2>Enviar mensagem</h2>
          <p className="sub">Respondemos em até 24h pelo WhatsApp ou e-mail.</p>

          <div className="frow">
            <Input
              {...register('nome')}
              label="Nome completo *"
              placeholder="Seu nome"
              error={errors.nome?.message}
              required
            />
            <Input
              {...register('whatsapp')}
              label="WhatsApp *"
              placeholder="(47) 9 9999-9999"
              error={errors.whatsapp?.message}
              onChange={(e) => {
                e.target.value = maskPhone(e.target.value);
                register('whatsapp').onChange(e);
              }}
              required
            />
          </div>

          <Input
            {...register('email')}
            label="E-mail"
            type="email"
            placeholder="seu@email.com"
            error={errors.email?.message}
          />

          <Select
            {...register('assunto')}
            label="Assunto *"
            options={assuntoOptions}
            error={errors.assunto?.message}
            required
          />

          <Textarea
            {...register('mensagem')}
            label="Mensagem *"
            placeholder="Descreva o que você precisa..."
            error={errors.mensagem?.message}
            required
          />

          <Button type="submit" className="btn-submit" fullWidth loading={submitting}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 2L11 13" />
              <path d="M22 2L15 22 11 13 2 9l20-7z" />
            </svg>
            {submitting ? 'Enviando…' : 'Enviar mensagem'}
          </Button>

          <p className="form-note">
            🔒 Usamos seus dados apenas para responder ao seu contato. Saiba mais na{' '}
            <a href="/privacidade/" className="text-red">
              Política de Privacidade
            </a>
            . Resposta em até 24h.
          </p>
        </form>

        <section aria-labelledby="canais-diretos">
          <span className="section-label" id="canais-diretos">
            Canais diretos
          </span>
          <div className="vip-grid">
            <a
              href="https://wa.me/5547984459259"
              target="_blank"
              rel="noopener noreferrer"
              className="vip-card wpp"
            >
              <div className="vip-icon">💬</div>
              <div className="vip-title">WhatsApp</div>
              <div className="vip-desc">(47) 98445-9259</div>
            </a>
            <a
              href="https://www.instagram.com/caixalike/"
              target="_blank"
              rel="noopener noreferrer"
              className="vip-card ig"
            >
              <div className="vip-icon">📸</div>
              <div className="vip-title">Instagram</div>
              <div className="vip-desc">@caixalike</div>
            </a>
          </div>
        </section>
      </main>
    </>
  );
}
