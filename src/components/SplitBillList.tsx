import { useState } from 'react';
import { Check, CheckCircle2, Circle, Copy, Share2, Trash2, Users } from 'lucide-react';
import { SplitBillEntry } from '../types';
import { computeSplitBillSummary, formatIDR, generateWhatsAppBillText } from '../utils/finance';

interface SplitBillListProps {
  tripName: string;
  splitBills: SplitBillEntry[];
  onTogglePaid: (id: string) => void;
  onDeleteSplitBill: (id: string) => void;
  onCopySuccess: (message: string) => void;
}

export function SplitBillList({
  tripName,
  splitBills,
  onTogglePaid,
  onDeleteSplitBill,
  onCopySuccess,
}: SplitBillListProps) {
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const summary = computeSplitBillSummary(splitBills);
  const waText = generateWhatsAppBillText(tripName, splitBills);

  const handleCopyWhatsApp = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(waText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = waText;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      onCopySuccess('Teks tagihan WhatsApp siap ditempel ke grup!');
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setShowPreview(true);
      onCopySuccess('Salin teks tagihan dari pratinjau di bawah.');
    }
  };

  if (splitBills.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-icon-well text-primary">
          <Users className="w-5 h-5" />
        </div>
        <h3 className="mt-4 font-display text-[17px] leading-[22px] font-semibold tracking-[-0.015em] text-on-surface">
          Belum ada catatan talangan teman
        </h3>
        <p className="mt-1.5 text-[13px] leading-[18px] text-on-surface-variant max-w-sm mx-auto">
          Ucapkan misal “Bayarin makan siang 240 ribu berempat sama Budi, Ani, Raka” — SakuJalan otomatis memisahkan porsi pribadimu dan piutang teman.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Split Bill Summary + Copy Tagihan ke WA Header */}
      <div className="px-5 py-4 border-b border-tab-track flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase">
            Piutang Belum Lunas
          </p>
          <div className="flex items-baseline gap-2.5 mt-1">
            <span
              data-testid="unpaid-total"
              className="font-mono text-[22px] leading-[26px] font-semibold tracking-[-0.02em] text-terracotta tabular-nums"
            >
              {formatIDR(summary.unpaidTotal)}
            </span>
            <span className="text-[12px] text-on-surface-variant">
              {summary.unpaidCount} belum · {summary.paidCount} lunas
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            className="min-h-[42px] px-3.5 py-2 text-[13px] font-semibold text-on-surface-variant hover:text-on-surface bg-icon-well hover:bg-tab-track active:scale-[0.97] rounded-full transition-all duration-100 ease-out whitespace-nowrap"
          >
            {showPreview ? 'Tutup Teks' : 'Pratinjau'}
          </button>
          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 text-[13px] font-semibold text-on-primary bg-primary hover:bg-[#153527] active:scale-[0.97] rounded-full transition-all duration-100 ease-out whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>Tersalin!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>Copy Tagihan ke WA</span>
              </>
            )}
          </button>
        </div>
      </div>

      {showPreview && (
        <div className="px-5 py-3.5 bg-background border-b border-tab-track">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase">
              Format Pesan WhatsApp
            </span>
            <button
              type="button"
              onClick={handleCopyWhatsApp}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline"
            >
              <Copy className="w-3.5 h-3.5" />
              Salin
            </button>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-[13px] leading-[19px] text-on-surface bg-surface border border-outline rounded-[10px] p-3.5">
            {waText}
          </pre>
        </div>
      )}

      <ul data-testid="splitbill-list" className="divide-y divide-tab-track">
        {splitBills.map((bill) => {
          const initial = bill.friendName.trim().charAt(0).toUpperCase() || '?';
          return (
            <li
              key={bill.id}
              className={`flex items-center justify-between gap-3 px-5 py-3.5 transition-colors duration-100 ease-out ${
                bill.isPaid ? 'bg-background/45' : 'hover:bg-background/60'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <div
                  aria-hidden="true"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-[15px] font-bold ${
                    bill.isPaid
                      ? 'bg-sage-tint text-on-sage-tint'
                      : 'bg-icon-well text-on-surface border border-outline'
                  }`}
                >
                  {initial}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p
                      className={`text-[15px] leading-[20px] font-semibold tracking-[-0.01em] truncate ${
                        bill.isPaid ? 'text-on-surface-variant line-through' : 'text-on-surface'
                      }`}
                    >
                      {bill.friendName}
                    </p>
                    <span
                      className={`text-[12px] font-medium shrink-0 ${
                        bill.isPaid ? 'text-primary' : 'text-terracotta'
                      }`}
                    >
                      {bill.isPaid ? 'Lunas' : 'Belum lunas'}
                    </span>
                  </div>

                  <p className="mt-0.5 text-[12px] leading-[16px] text-on-surface-variant truncate">
                    {bill.item} · Total{' '}
                    <span className="font-mono tabular-nums">{formatIDR(bill.totalBill)}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <span
                  className={`font-mono text-[15px] leading-[20px] font-semibold tracking-[-0.02em] tabular-nums ${
                    bill.isPaid ? 'text-on-surface-variant line-through' : 'text-on-surface'
                  }`}
                >
                  {formatIDR(bill.amountOwed)}
                </span>

                <button
                  type="button"
                  onClick={() => onTogglePaid(bill.id)}
                  aria-pressed={bill.isPaid}
                  aria-label={
                    bill.isPaid
                      ? `Tandai ${bill.friendName} belum lunas`
                      : `Tandai ${bill.friendName} sudah lunas`
                  }
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold active:scale-[0.97] transition-all duration-100 ease-out whitespace-nowrap ${
                    bill.isPaid
                      ? 'bg-sage-tint text-on-sage-tint hover:bg-primary hover:text-on-primary'
                      : 'bg-icon-well text-on-surface border border-outline hover:border-primary/40 hover:bg-sage-tint/70 hover:text-primary'
                  }`}
                >
                  {bill.isPaid ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Lunas</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-3.5 h-3.5" />
                      <span>Tandai Lunas</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteSplitBill(bill.id)}
                  aria-label={`Hapus tagihan ${bill.friendName}`}
                  className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full text-on-surface-variant/70 hover:text-terracotta hover:bg-terracotta-tint active:scale-[0.97] transition-all duration-100 ease-out"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
