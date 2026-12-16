'use client';

import { useEffect, useRef, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/utils/format';
<<<<<<< HEAD
import { PIX_CONFIG } from '@/lib/payments/pix-static';
=======
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
import QRCode from 'qrcode';

interface PixModuleProps {
  orderCode: string;
  amount: number;
  itemName: string;
  pixPayload?: string;
  pixQrCode?: string;
<<<<<<< HEAD
  pixMode?: 'dynamic' | 'static' | null;
}

export function PixModule({ orderCode, amount, itemName, pixPayload, pixQrCode, pixMode }: PixModuleProps) {
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // O QR é sempre derivado do payload "copia e cola" (ou da imagem pronta do provedor)
  useEffect(() => {
    let cancelled = false;
    async function generateQr() {
      setLoading(true);
      try {
        if (pixQrCode) {
          if (!cancelled) setQrCodeDataUrl(pixQrCode.startsWith('data:') ? pixQrCode : `data:image/png;base64,${pixQrCode}`);
        } else if (pixPayload) {
          const dataUrl = await QRCode.toDataURL(pixPayload, {
            width: 220,
            margin: 2,
            color: { dark: '#000000', light: '#ffffff' },
            errorCorrectionLevel: 'M',
          });
          if (!cancelled) setQrCodeDataUrl(dataUrl);
        } else if (!cancelled) {
          setQrCodeDataUrl('');
        }
      } catch (error) {
        console.error('Erro ao gerar QR PIX:', error);
        if (!cancelled) setQrCodeDataUrl('');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    generateQr();
    return () => {
      cancelled = true;
    };
  }, [pixPayload, pixQrCode]);

  const copyToClipboard = async () => {
    if (!pixPayload) return;
    let ok = false;
    try {
      await navigator.clipboard.writeText(pixPayload);
      ok = true;
    } catch {
      try {
        textareaRef.current?.select();
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
    }
    if (ok) {
=======
}

export function PixModule({ orderCode, amount, itemName, pixPayload, pixQrCode }: PixModuleProps) {
  const [pixCode, setPixCode] = useState<string>('');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const qrRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    async function generatePix() {
      setLoading(true);
      try {
        // Usar payload real do Mercado Pago se disponível
        if (pixPayload) {
          setPixCode(pixPayload);
        } else {
          // Fallback: gerar BR Code local (para desenvolvimento)
          const payload = generateBrCodePayload(amount, orderCode);
          setPixCode(payload);
        }

        // Gerar QR Code
        const source = pixQrCode || pixCode;
        if (source) {
          let dataUrl: string;
          if (pixQrCode && pixQrCode.startsWith('data:')) {
            dataUrl = pixQrCode;
          } else if (pixQrCode) {
            // Base64 do Mercado Pago
            dataUrl = `data:image/png;base64,${pixQrCode}`;
          } else {
            dataUrl = await QRCode.toDataURL(source, {
              width: 200,
              margin: 2,
              color: { dark: '#000000', light: '#ffffff' },
              errorCorrectionLevel: 'M',
            });
          }
          setQrCodeDataUrl(dataUrl);
        }
      } catch (error) {
        console.error('Erro ao gerar PIX:', error);
      } finally {
        setLoading(false);
      }
    }
    generatePix();
  }, [orderCode, amount, itemName, pixPayload, pixQrCode]);

  const copyToClipboard = async () => {
    if (!pixCode || !textareaRef.current) return;
    
    try {
      await navigator.clipboard.writeText(pixCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      textareaRef.current.select();
      document.execCommand('copy');
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const formattedAmount = formatCurrency(amount);

  return (
<<<<<<< HEAD
    <Card variant="default" padding="lg" className="pix-module" style={{ marginBottom: '16px' }}>
=======
    <Card variant="default" padding="lg" className="pix-module">
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
      <h3 className="flex items-center gap-2 mb-4">
        📱 PIX Instantâneo
        <span className="badge badge-pix">Instantâneo</span>
      </h3>

<<<<<<< HEAD
      <div className="pix-value-tag font-mono text-red text-2xl font-bold mb-6">{formattedAmount}</div>

      <div className="pix-cols" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '16px', alignItems: 'start' }}>
        <div
          className="qr-box"
          style={{ background: '#fff', borderRadius: '8px', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: '200px', minHeight: '200px' }}
        >
          {loading ? (
            <div style={{ color: '#555', fontSize: '13px' }}>Gerando QR...</div>
          ) : qrCodeDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qrCodeDataUrl} alt={`QR Code PIX - ${formattedAmount}`} width={180} height={180} />
          ) : (
            <div style={{ color: '#555', fontSize: '13px' }}>QR indisponível — use o copia e cola</div>
=======
      <div className="pix-value-tag font-mono text-red text-2xl font-bold mb-6">
        {formattedAmount}
      </div>

      <div className="pix-cols" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '16px', alignItems: 'start' }}>
        <div className="qr-box" style={{ background: '#fff', borderRadius: '8px', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {loading ? (
            <div className="w-48 h-48 flex items-center justify-center text-muted">Gerando QR...</div>
          ) : qrCodeDataUrl ? (
            <img src={qrCodeDataUrl} alt={`QR Code PIX - ${formattedAmount}`} width={180} height={180} />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center text-muted">QR indisponível</div>
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
          )}
        </div>

        <div>
          <label htmlFor="pix-copia-cola" className="sr-only">Código PIX copia e cola</label>
          <textarea
            ref={textareaRef}
            id="pix-copia-cola"
            className="copy-input"
<<<<<<< HEAD
            rows={5}
            readOnly
            value={pixPayload || 'Gerando...'}
            onFocus={(e) => e.currentTarget.select()}
=======
            rows={4}
            readOnly
            value={pixCode || 'Gerando...'}
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
            style={{
              width: '100%',
              background: '#1A1A1A',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '7px',
              color: 'rgba(255,255,255,0.6)',
              fontSize: '10px',
              padding: '10px 12px',
              fontFamily: 'monospace',
              minWidth: 0,
<<<<<<< HEAD
              resize: 'vertical',
            }}
          />
          <div className="copy-row" style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <Button
              variant={copied ? 'success' : 'secondary'}
              size="md"
              onClick={copyToClipboard}
              disabled={!pixPayload}
=======
            }}
          />
          <div className="copy-row" style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <Button 
              variant={copied ? 'success' : 'secondary'} 
              size="md"
              onClick={copyToClipboard}
              disabled={!pixCode || loading}
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
              className="btn-copy"
            >
              {copied ? '✓ Copiado' : 'Copiar'}
            </Button>
          </div>
          {copied && (
<<<<<<< HEAD
            <div className="copy-confirm visible" style={{ color: '#00c875', fontWeight: 600, fontSize: '12px', marginTop: '6px' }} role="status">
=======
            <div className="copy-confirm visible" style={{ color: '#00c875', fontWeight: 600, fontSize: '12px', marginTop: '6px' }}>
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
              ✓ Código copiado! Cole no app do banco.
            </div>
          )}
          <p style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '10px' }}>
<<<<<<< HEAD
            Abra o app do banco → Pagar com PIX → Copia e cola → Confirmar.
            {pixMode !== 'dynamic' && (
              <>
                {' '}No app do banco, o recebedor aparecerá como <strong>{PIX_CONFIG.receiverName}</strong>.
              </>
            )}
=======
            Abra o app do banco → Pagar com PIX → Copia e cola → Confirmar. 
            <span id="pix-benef">
              No app do banco, o recebedor aparecerá como <strong>ALEXANDRE WALTRICH ROCHA</strong>.
            </span>
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
          </p>
        </div>
      </div>
    </Card>
  );
}
<<<<<<< HEAD
=======

// Função simplificada para gerar payload BR Code (EMV) - fallback para desenvolvimento
function generateBrCodePayload(amountCents: number, txid: string): string {
  const amount = (amountCents / 100).toFixed(2);
  const chave = '77e8169e-8a5f-4d6b-92b1-c26b1a9aa910';
  const nome = 'ALEXANDRE WALTRICH ROCHA';
  const cidade = 'JOINVILLE';
  
  function tlv(id: string, value: string) {
    return id.padStart(2, '0') + value.length.toString().padStart(2, '0') + value;
  }
  
  function crc16(str: string) {
    let crc = 0xFFFF;
    for (let i = 0; i < str.length; i++) {
      crc ^= str.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) {
        crc = (crc & 0x8000) ? (crc << 1) ^ 0x1021 : crc << 1;
        crc &= 0xFFFF;
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }
  
  function clean(text: string, max: number) {
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9 ]/g, '')
      .toUpperCase()
      .substring(0, max)
      .trim();
  }
  
  let payload = tlv('00', '01');
  payload += tlv('26', tlv('00', 'br.gov.bcb.pix') + tlv('01', chave));
  payload += tlv('52', '0000');
  payload += tlv('53', '986');
  payload += tlv('54', amount);
  payload += tlv('58', 'BR');
  payload += tlv('59', clean(nome, 25));
  payload += tlv('60', clean(cidade, 15));
  payload += tlv('62', tlv('05', clean(txid, 25).replace(/ /g, '') || '***'));
  payload += '6304';
  payload += crc16(payload);
  
  return payload;
}
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
