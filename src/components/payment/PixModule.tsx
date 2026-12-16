'use client';

import { useEffect, useRef, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/utils/format';
import { PIX_CONFIG } from '@/lib/payments/pix-static';
import QRCode from 'qrcode';

interface PixModuleProps {
  orderCode: string;
  amount: number;
  itemName: string;
  pixPayload?: string;
  pixQrCode?: string;
  pixMode?: 'dynamic' | 'static' | null;
}

export function PixModule({
  orderCode,
  amount,
  itemName,
  pixPayload,
  pixQrCode,
  pixMode,
}: PixModuleProps) {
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
          if (!cancelled)
            setQrCodeDataUrl(
              pixQrCode.startsWith('data:') ? pixQrCode : `data:image/png;base64,${pixQrCode}`
            );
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
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const formattedAmount = formatCurrency(amount);

  return (
    <Card
      variant="default"
      padding="lg"
      id="pixResult"
      className="pix-module visible"
      style={{ marginBottom: '16px' }}
    >
      <h3 className="mb-4 flex items-center gap-2">
        📱 PIX Instantâneo
        <span className="badge badge-pix">Instantâneo</span>
      </h3>

      <div id="pixValueTag" className="pix-value-tag mb-6 font-mono text-2xl font-bold text-red">
        {formattedAmount}
      </div>

      <div
        className="pix-cols"
        style={{
          display: 'grid',
          gridTemplateColumns: 'auto 1fr',
          gap: '16px',
          alignItems: 'start',
        }}
      >
        <div
          className="qr-box"
          style={{
            background: '#fff',
            borderRadius: '8px',
            padding: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: '200px',
            minHeight: '200px',
          }}
        >
          {loading ? (
            <div style={{ color: '#555', fontSize: '13px' }}>Gerando QR...</div>
          ) : qrCodeDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrCodeDataUrl}
              alt={`QR Code PIX - ${formattedAmount}`}
              width={180}
              height={180}
            />
          ) : (
            <div style={{ color: '#555', fontSize: '13px' }}>
              QR indisponível — use o copia e cola
            </div>
          )}
        </div>

        <div>
          <label htmlFor="pixCodigo" className="sr-only">
            Código PIX copia e cola
          </label>
          <textarea
            ref={textareaRef}
            id="pixCodigo"
            className="copy-input"
            rows={5}
            readOnly
            value={pixPayload || 'Gerando...'}
            onFocus={(e) => e.currentTarget.select()}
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
              resize: 'vertical',
            }}
          />
          <div className="copy-row" style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <Button
              id="btnCopyPix"
              variant={copied ? 'success' : 'secondary'}
              size="md"
              onClick={copyToClipboard}
              disabled={!pixPayload}
              className="btn-copy"
            >
              {copied ? '✓ Copiado' : 'Copiar'}
            </Button>
          </div>
          {copied && (
            <div
              className="copy-confirm visible"
              style={{ color: '#00c875', fontWeight: 600, fontSize: '12px', marginTop: '6px' }}
              role="status"
            >
              ✓ Código copiado! Cole no app do banco.
            </div>
          )}
          <p style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '10px' }}>
            Abra o app do banco → Pagar com PIX → Copia e cola → Confirmar.
            {pixMode !== 'dynamic' && (
              <>
                {' '}
                No app do banco, o recebedor aparecerá como{' '}
                <strong>{PIX_CONFIG.receiverName}</strong>.
              </>
            )}
          </p>
        </div>
      </div>
    </Card>
  );
}
