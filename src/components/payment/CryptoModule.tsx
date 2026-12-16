'use client';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/utils/format';
import QRCode from 'qrcode';
<<<<<<< HEAD
import { useEffect, useRef, useState } from 'react';
=======
import { useEffect, useState } from 'react';
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386

interface CryptoModuleProps {
  orderCode: string;
  amount: number;
  itemName: string;
  rlusdAddress: string;
}

export function CryptoModule({ orderCode, amount, itemName, rlusdAddress }: CryptoModuleProps) {
  const [copied, setCopied] = useState(false);
<<<<<<< HEAD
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
=======
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const formattedAmount = formatCurrency(amount);

  useEffect(() => {
    async function generateQr() {
      try {
        // URI XRPL para RLUSD (formato simplificado)
        // Em produção, usar formato xrpl: ou URI padronizado
        const uri = `xrpl:${rlusdAddress}?amount=${(amount/100).toFixed(2)}&currency=RLUSD&memo=${orderCode}`;
        const dataUrl = await QRCode.toDataURL(uri, {
          width: 140,
          margin: 2,
          color: { dark: '#000000', light: '#ffffff' },
          errorCorrectionLevel: 'M',
        });
        setQrCodeDataUrl(dataUrl);
      } catch (error) {
        console.error('Erro ao gerar QR RLUSD:', error);
      } finally {
        setLoading(false);
      }
    }
    generateQr();
  }, [orderCode, amount, rlusdAddress]);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(rlusdAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
    }
  };

  return (
    <Card variant="default" padding="lg" className="crypto-module">
      <h3 className="flex items-center gap-2 mb-3">
        🪙 Criptomoeda RLUSD · XRPL
        <span className="badge badge-crypto">Crypto</span>
      </h3>
      <p style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '14px' }}>
        Pagamento via RLUSD na rede XRP Ledger.
      </p>

      <Card variant="bordered" padding="md" className="crypto-card-full">
        <h4>RLUSD (XRPL)</h4>
        <div className="crypto-net-tag" style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '12px' }}>
          Ripple USD — XRP Ledger
        </div>

        {qrCodeDataUrl && (
<<<<<<< HEAD
          <div
            className="crypto-qr-box"
            style={{ background: '#fff', borderRadius: '7px', padding: '10px', display: 'flex', justifyContent: 'center', marginBottom: '12px', maxWidth: '170px' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrCodeDataUrl} alt="QR Code da carteira RLUSD" width={140} height={140} style={{ objectFit: 'contain' }} />
=======
          <div className="crypto-qr-box" style={{ background: '#fff', borderRadius: '7px', padding: '10px', display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <img src={qrCodeDataUrl} alt={`QR Code RLUSD - ${formattedAmount}`} width={140} height={140} style={{ objectFit: 'contain', borderRadius: '4px' }} />
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
          </div>
        )}

        <div className="addr-label" style={{ fontSize: '10px', color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '5px' }}>
          Endereço da carteira
        </div>
        <div className="addr-row" style={{ display: 'flex', gap: '6px' }}>
          <input
<<<<<<< HEAD
            ref={inputRef}
=======
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
            type="text"
            id="endereco-rlusd"
            readOnly
            value={rlusdAddress}
<<<<<<< HEAD
            onFocus={(e) => e.currentTarget.select()}
=======
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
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
<<<<<<< HEAD
=======
              wordBreak: 'break-all',
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
            }}
            aria-label="Endereço da carteira RLUSD"
          />
          <Button
            variant={copied ? 'success' : 'primary'}
            size="md"
<<<<<<< HEAD
            onClick={() => copy(rlusdAddress, setCopied)}
=======
            onClick={copyAddress}
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
            className="btn-addr"
            style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
          >
            {copied ? '✓ Copiado' : 'Copiar'}
          </Button>
        </div>

<<<<<<< HEAD
        <div className="addr-label" style={{ fontSize: '10px', color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '14px 0 5px' }}>
          Memo (código do pedido)
        </div>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <code style={{ flex: 1, background: '#0A0A0A', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '10px 14px', fontFamily: 'monospace', fontWeight: 700, letterSpacing: '0.1em' }}>
            {orderCode}
          </code>
          <Button variant={copiedMemo ? 'success' : 'secondary'} size="md" onClick={() => copy(orderCode, setCopiedMemo)} style={{ flexShrink: 0 }}>
            {copiedMemo ? '✓ Copiado' : 'Copiar'}
          </Button>
        </div>

        <div className="risk-note" style={{ marginTop: '12px', fontSize: '11px', color: '#ff6060', background: 'rgba(255,60,60,.07)', border: '1px solid rgba(255,60,60,.15)', borderRadius: '6px', padding: '7px 10px', lineHeight: 1.4 }}>
          ⚠️ Envie apenas <strong>RLUSD</strong> pela rede <strong>XRPL</strong>. Outras redes/ativos não serão creditados.
          <br />
          Cole o código do pedido no campo <strong>Memo</strong> da transação e, depois de enviar, mande o código e o <em>hash</em> da transação pelo WhatsApp.
        </div>

        <p style={{ marginTop: '12px', fontSize: '12px', color: 'var(--muted)' }}>
          Valor do pedido: <strong>{formattedAmount}</strong> — envie o equivalente em RLUSD (1 RLUSD ≈ 1 USD, pela cotação do dia).
=======
        <div className="risk-note" style={{ marginTop: '12px', fontSize: '11px', color: '#ff6060', background: 'rgba(255,60,60,.07)', border: '1px solid rgba(255,60,60,.15)', borderRadius: '6px', padding: '7px 10px', lineHeight: 1.4 }}>
          ⚠️ Envie apenas <strong>RLUSD</strong> pela rede <strong>XRPL</strong>. Outras redes/ativos não serão creditados.
          <br />
          <strong>Importante:</strong> Inclua o código do pedido <code style={{background:'rgba(255,255,255,.1)',padding:'0 4px',borderRadius:'4px'}}>{orderCode}</code> no campo <em>Memo</em> ou <em>Destination Tag</em> da transação.
        </div>

        <p style={{ marginTop: '12px', fontSize: '12px', color: 'var(--muted)' }}>
          Valor estimado: <strong>{formattedAmount}</strong> (≈ {(amount/100/5.2).toFixed(2)} RLUSD @ 1 USD = 5.20 BRL)
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
        </p>
      </Card>
    </Card>
  );
<<<<<<< HEAD
}
=======
}
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
