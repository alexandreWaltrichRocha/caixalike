'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useRlusdWatch } from '@/hooks/useRlusdWatch';
import { formatCurrency } from '@/lib/utils/format';

interface CryptoModuleProps {
  orderCode: string;
  amount: number;
  itemName: string;
  rlusdAddress: string;
  expectedAmount: number;
  /** Destination Tag do pedido (identifica o pagamento na XRPL) */
  destinationTag?: number | null;
  /** Já foi pago (ex.: tela do pedido reaberta) */
  alreadyPaid?: boolean;
  onPaid?: () => void;
}

export function CryptoModule({
  orderCode,
  amount,
  itemName,
  rlusdAddress,
  expectedAmount,
  destinationTag = null,
  alreadyPaid = false,
  onPaid,
}: CryptoModuleProps) {
  const [copied, setCopied] = useState<'address' | 'tag' | 'memo' | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  const validAmount = Number.isFinite(expectedAmount) && expectedAmount > 0;

  const watch = useRlusdWatch(orderCode, validAmount && !alreadyPaid, onPaid);
  const paid = alreadyPaid || watch.paid;

  useEffect(() => {
    if (!rlusdAddress || !validAmount) {
      setQrCodeDataUrl('');
      return;
    }

    let cancelled = false;

    QRCode.toDataURL(rlusdAddress, {
      width: 140,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (!cancelled) setQrCodeDataUrl(url);
      })
      .catch((error) => {
        console.error('Erro ao gerar QR RLUSD:', error);
      });

    return () => {
      cancelled = true;
    };
  }, [rlusdAddress, validAmount]);

  const copy = async (text: string, which: 'address' | 'tag' | 'memo') => {
    let success = false;

    try {
      await navigator.clipboard.writeText(text);
      success = true;
    } catch {
      try {
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.select();
        }
        success = document.execCommand('copy');
      } catch {
        success = false;
      }
    }

    if (success) {
      setCopied(which);
      setTimeout(() => setCopied(null), 3000);
    }
  };

  if (!validAmount || !rlusdAddress) {
    return (
      <Card variant="default" padding="lg">
        <p role="alert" style={{ color: '#ff6060' }}>
          Não foi possível obter os dados do pagamento RLUSD. Tente novamente.
        </p>
      </Card>
    );
  }

  if (paid) {
    return (
      <Card variant="default" padding="lg" className="crypto-module">
        <div role="status" className="text-center">
          <p className="mb-2 text-4xl">✅</p>
          <h3 className="mb-2 text-lg font-bold">Pagamento RLUSD recebido!</h3>
          <p className="mb-4 text-sm text-muted">
            Conferimos a transação na blockchain. Seu pedido <strong>{orderCode}</strong> foi
            registrado como pago e entraremos em contato pelo WhatsApp.
          </p>
          <Link href={`/pedido/${orderCode}`} className="btn-ghost btn-sm">
            Ver meu pedido
          </Link>
        </div>
      </Card>
    );
  }

  const copyLabel = (which: 'address' | 'tag' | 'memo') =>
    copied === which ? '✓ Copiado' : 'Copiar';

  return (
    <Card variant="default" padding="lg" className="crypto-module">
      <h3 className="mb-3 flex items-center gap-2">
        🪙 Criptomoeda RLUSD · XRPL
        <span className="badge badge-crypto">Crypto</span>
      </h3>

      <p className="mb-4 text-sm" style={{ color: 'var(--muted)' }}>
        Pagamento via RLUSD na rede XRP Ledger.
      </p>

      <Card variant="bordered" padding="md" className="crypto-card-full">
        <h4 className="mb-3 font-bold">{itemName}</h4>

        <p className="text-sm text-muted">Valor do pedido:</p>
        <p className="mb-4 font-bold">{formatCurrency(amount)}</p>

        {/* QUANTIDADE EXATA */}
        <div className="mb-5 rounded-lg border border-blue/30 bg-blue/10 p-4">
          <p className="mb-2 text-sm text-muted">Quantidade exata para pagamento:</p>
          <p className="text-2xl font-bold text-green">{expectedAmount.toFixed(2)} RLUSD</p>
        </div>

        <div
          className="crypto-net-tag"
          style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '12px' }}
        >
          Ripple USD | XRP Ledger
        </div>

        {/* QR CODE DA CARTEIRA */}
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
              alt="QR Code do endereço XRPL"
              width={140}
              height={140}
              style={{ objectFit: 'contain' }}
            />
          </div>
        )}

        <p className="mb-2 text-xs font-bold uppercase text-muted">Endereço da carteira</p>

        <div className="addr-row" style={{ display: 'flex', gap: '6px' }}>
          <input
            ref={inputRef}
            type="text"
            id="endereco-rlusd"
            readOnly
            value={rlusdAddress}
            onFocus={(event) => event.currentTarget.select()}
            className="addr-input"
            style={{
              flex: 1,
              background: '#0A0A0A',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: 700,
              padding: '12px 14px',
              fontFamily: 'monospace',
              minWidth: 0,
            }}
            aria-label="Endereço da carteira RLUSD"
          />

          <Button
            variant={copied === 'address' ? 'success' : 'primary'}
            size="md"
            onClick={() => copy(rlusdAddress, 'address')}
          >
            {copyLabel('address')}
          </Button>
        </div>

        {/* DESTINATION TAG (principal) */}
        {destinationTag !== null && (
          <>
            <p className="mb-2 mt-5 text-xs font-bold uppercase text-muted">
              Destination Tag (obrigatório)
            </p>

            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <code
                data-testid="rlusd-dest-tag"
                style={{
                  flex: 1,
                  background: '#0A0A0A',
                  border: '1px solid rgba(255,176,32,0.45)',
                  borderRadius: '6px',
                  padding: '10px 14px',
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  fontSize: '16px',
                  overflowWrap: 'anywhere',
                }}
              >
                {destinationTag}
              </code>

              <Button
                variant={copied === 'tag' ? 'success' : 'primary'}
                size="md"
                onClick={() => copy(String(destinationTag), 'tag')}
              >
                {copyLabel('tag')}
              </Button>
            </div>
          </>
        )}

        {/* MEMO (alternativa) */}
        <p className="mb-2 mt-5 text-xs font-bold uppercase text-muted">
          Memo do pedido{destinationTag !== null ? ' (opcional)' : ''}
        </p>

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
              overflowWrap: 'anywhere',
            }}
          >
            {orderCode}
          </code>

          <Button
            variant={copied === 'memo' ? 'success' : 'secondary'}
            size="md"
            onClick={() => copy(orderCode, 'memo')}
          >
            {copyLabel('memo')}
          </Button>
        </div>

        {/* INSTRUÇÕES */}
        <div
          className="risk-note"
          style={{
            marginTop: '16px',
            fontSize: '12px',
            color: '#ffb020',
            background: 'rgba(255,176,32,.07)',
            border: '1px solid rgba(255,176,32,.25)',
            borderRadius: '6px',
            padding: '12px',
            lineHeight: 1.6,
          }}
        >
          <strong>Instruções de pagamento</strong>

          <ol className="mt-2 list-decimal pl-5">
            <li>Selecione RLUSD na rede XRP Ledger (XRPL).</li>
            <li>
              Envie exatamente <strong>{expectedAmount.toFixed(2)} RLUSD</strong>.
            </li>
            {destinationTag !== null ? (
              <li>
                Preencha o campo <strong>Destination Tag</strong> com{' '}
                <strong>{destinationTag}</strong>. Sem ele não conseguimos identificar seu pedido.
              </li>
            ) : (
              <li>Informe o código do pedido no campo Memo.</li>
            )}
            <li>Depois de enviar, aguarde: detectamos o pagamento automaticamente.</li>
          </ol>
        </div>

        <p className="mt-4 text-xs text-muted">
          O QR Code contém somente o endereço da carteira. Confira a rede, a quantidade e o
          Destination Tag antes de confirmar a transferência.
        </p>

        {/* ACOMPANHAMENTO */}
        <div
          role="status"
          aria-live="polite"
          className="mt-4 rounded-lg border border-blue/30 bg-blue/10 p-4"
        >
          <p className="mb-1 font-bold">⏳ Aguardando pagamento</p>

          <p className="text-sm text-muted">
            Consultamos a blockchain a cada poucos segundos. Esta tela atualiza sozinha quando a
            transação for confirmada (normalmente em menos de 1 minuto após o envio).
          </p>

          {watch.underpaid && (
            <p className="mt-2 text-sm" style={{ color: '#ffb020' }}>
              Recebemos {watch.underpaid.received.toFixed(2)} RLUSD, mas o pedido pede{' '}
              {watch.underpaid.expected.toFixed(2)} RLUSD. Envie a diferença com o mesmo Destination
              Tag ou fale conosco pelo WhatsApp.
            </p>
          )}

          {watch.error && (
            <p className="mt-2 text-sm" style={{ color: '#ff6060' }}>
              {watch.error}
            </p>
          )}

          <Button
            className="mt-3"
            size="sm"
            variant="secondary"
            onClick={() => void watch.checkNow()}
            disabled={watch.checking}
            loading={watch.checking}
          >
            Já paguei, verificar agora
          </Button>
        </div>

        <p className="mt-3 text-xs text-muted">
          Demorou? Envie o código do pedido e o hash da transação pelo WhatsApp para conferência
          manual.
        </p>
      </Card>
    </Card>
  );
}
