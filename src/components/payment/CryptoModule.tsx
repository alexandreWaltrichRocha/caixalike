'use client';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/utils/format';
import QRCode from 'qrcode';
import { useEffect, useRef, useState } from 'react';

interface CryptoModuleProps {
  orderCode: string;
  amount: number;
  itemName: string;
  rlusdAddress: string;
}

export function CryptoModule({ orderCode, amount, itemName, rlusdAddress }: CryptoModuleProps) {
  const [copied, setCopied] = useState(false);
  const [copiedMemo, setCopiedMemo] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);
  const formattedAmount = formatCurrency(amount);

  // QR apenas com o endereço da carteira: é o formato aceito por qualquer carteira XRPL
  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(rlusdAddress, {
      width: 140,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' },
      errorCorrectionLevel: 'M',
    })
      .then((url) => !cancelled && setQrCodeDataUrl(url))
      .catch((error) => console.error('Erro ao gerar QR RLUSD:', error));
    return () => {
      cancelled = true;
    };
  }, [rlusdAddress]);

  const copy = async (text: string, onDone: (v: boolean) => void) => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      try {
        inputRef.current?.select();
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
    }
    if (ok) {
      onDone(true);
      setTimeout(() => onDone(false), 3000);
    }
  };

  return (
    <Card variant="default" padding="lg" className="crypto-module">
      <h3 className="mb-3 flex items-center gap-2">
        🪙 Criptomoeda RLUSD · XRPL
        <span className="badge badge-crypto">Crypto</span>
      </h3>
      <p style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '14px' }}>
        Pagamento via RLUSD na rede XRP Ledger.
      </p>

      <Card variant="bordered" padding="md" className="crypto-card-full">
        <h4>RLUSD (XRPL)</h4>
        <div
          className="crypto-net-tag"
          style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '12px' }}
        >
          Ripple USD — XRP Ledger
        </div>

        {qrCodeDataUrl && (
          <div
            className="crypto-qr-box"
            style={{
              background: '#fff',
              borderRadius: '7px',
              padding: '10px',
              display: 'flex',
              justifyContent: 'center',
              marginBottom: '12px',
              maxWidth: '170px',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrCodeDataUrl}
              alt="QR Code da carteira RLUSD"
              width={140}
              height={140}
              style={{ objectFit: 'contain' }}
            />
          </div>
        )}

        <div
          className="addr-label"
          style={{
            fontSize: '10px',
            color: 'var(--muted)',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: '5px',
          }}
        >
          Endereço da carteira
        </div>
        <div className="addr-row" style={{ display: 'flex', gap: '6px' }}>
          <input
            ref={inputRef}
            type="text"
            id="endereco-rlusd"
            readOnly
            value={rlusdAddress}
            onFocus={(e) => e.currentTarget.select()}
            className="addr-input"
            style={{
              flex: 1,
              background: '#0A0A0A',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '6px',
              color: 'rgba(255,255,255,0.9)',
              fontSize: '14px',
              fontWeight: 700,
              padding: '12px 14px',
              fontFamily: 'monospace',
              minWidth: 0,
            }}
            aria-label="Endereço da carteira RLUSD"
          />
          <Button
            variant={copied ? 'success' : 'primary'}
            size="md"
            onClick={() => copy(rlusdAddress, setCopied)}
            className="btn-addr"
            style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
          >
            {copied ? '✓ Copiado' : 'Copiar'}
          </Button>
        </div>

        <div
          className="addr-label"
          style={{
            fontSize: '10px',
            color: 'var(--muted)',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            margin: '14px 0 5px',
          }}
        >
          Memo (código do pedido)
        </div>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <code
            style={{
              flex: 1,
              background: '#0A0A0A',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '6px',
              padding: '10px 14px',
              fontFamily: 'monospace',
              fontWeight: 700,
              letterSpacing: '0.1em',
            }}
          >
            {orderCode}
          </code>
          <Button
            variant={copiedMemo ? 'success' : 'secondary'}
            size="md"
            onClick={() => copy(orderCode, setCopiedMemo)}
            style={{ flexShrink: 0 }}
          >
            {copiedMemo ? '✓ Copiado' : 'Copiar'}
          </Button>
        </div>

        <div
          className="risk-note"
          style={{
            marginTop: '12px',
            fontSize: '11px',
            color: '#ff6060',
            background: 'rgba(255,60,60,.07)',
            border: '1px solid rgba(255,60,60,.15)',
            borderRadius: '6px',
            padding: '7px 10px',
            lineHeight: 1.4,
          }}
        >
          ⚠️ Envie apenas <strong>RLUSD</strong> pela rede <strong>XRPL</strong>. Outras
          redes/ativos não serão creditados.
          <br />
          Cole o código do pedido no campo <strong>Memo</strong> da transação e, depois de enviar,
          mande o código e o <em>hash</em> da transação pelo WhatsApp.
        </div>

        <p style={{ marginTop: '12px', fontSize: '12px', color: 'var(--muted)' }}>
          Valor do pedido: <strong>{formattedAmount}</strong> — envie o equivalente em RLUSD (1
          RLUSD ≈ 1 USD, pela cotação do dia).
        </p>
      </Card>
    </Card>
  );
}
