'use client';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/utils/format';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

interface CryptoModuleProps {
  orderCode: string;
  amount: number;
  itemName: string;
  rlusdAddress: string;
}

export function CryptoModule({ orderCode, amount, itemName, rlusdAddress }: CryptoModuleProps) {
  const [copied, setCopied] = useState(false);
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
          <div className="crypto-qr-box" style={{ background: '#fff', borderRadius: '7px', padding: '10px', display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <img src={qrCodeDataUrl} alt={`QR Code RLUSD - ${formattedAmount}`} width={140} height={140} style={{ objectFit: 'contain', borderRadius: '4px' }} />
          </div>
        )}

        <div className="addr-label" style={{ fontSize: '10px', color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '5px' }}>
          Endereço da carteira
        </div>
        <div className="addr-row" style={{ display: 'flex', gap: '6px' }}>
          <input
            type="text"
            id="endereco-rlusd"
            readOnly
            value={rlusdAddress}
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
              wordBreak: 'break-all',
            }}
            aria-label="Endereço da carteira RLUSD"
          />
          <Button
            variant={copied ? 'success' : 'primary'}
            size="md"
            onClick={copyAddress}
            className="btn-addr"
            style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
          >
            {copied ? '✓ Copiado' : 'Copiar'}
          </Button>
        </div>

        <div className="risk-note" style={{ marginTop: '12px', fontSize: '11px', color: '#ff6060', background: 'rgba(255,60,60,.07)', border: '1px solid rgba(255,60,60,.15)', borderRadius: '6px', padding: '7px 10px', lineHeight: 1.4 }}>
          ⚠️ Envie apenas <strong>RLUSD</strong> pela rede <strong>XRPL</strong>. Outras redes/ativos não serão creditados.
          <br />
          <strong>Importante:</strong> Inclua o código do pedido <code style={{background:'rgba(255,255,255,.1)',padding:'0 4px',borderRadius:'4px'}}>{orderCode}</code> no campo <em>Memo</em> ou <em>Destination Tag</em> da transação.
        </div>

        <p style={{ marginTop: '12px', fontSize: '12px', color: 'var(--muted)' }}>
          Valor estimado: <strong>{formattedAmount}</strong> (≈ {(amount/100/5.2).toFixed(2)} RLUSD @ 1 USD = 5.20 BRL)
        </p>
      </Card>
    </Card>
  );
}