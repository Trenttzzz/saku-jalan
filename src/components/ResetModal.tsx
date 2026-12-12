import { RotateCcw, Trash2, X } from 'lucide-react';

interface ResetModalProps {
  isOpen: boolean;
  walletTitle: string;
  isDemoAccount: boolean;
  onClose: () => void;
  onClearCurrentWallet: () => void;
  onRestoreDemo: () => void;
}

export function ResetModal({
  isOpen,
  walletTitle,
  isDemoAccount,
  onClose,
  onClearCurrentWallet,
  onRestoreDemo,
}: ResetModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/45 p-4"
    >
      <div className="animate-surface-enter w-full max-w-md rounded-[14px] bg-surface border border-outline p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="reset-modal-title"
              className="font-display text-[17px] leading-[22px] font-semibold tracking-[-0.015em] text-on-surface"
            >
              Reset Data Dompet
            </h2>
            <p className="text-[13px] leading-[18px] text-on-surface-variant mt-1">
              Atur ulang catatan pada dompet <strong className="text-on-surface">{walletTitle}</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog reset data"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full bg-icon-well text-on-surface-variant hover:text-on-surface active:scale-[0.97] transition-all duration-100 ease-out"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              onClearCurrentWallet();
              onClose();
            }}
            className="w-full min-h-[52px] flex items-center gap-3 rounded-[10px] border border-terracotta/30 bg-terracotta-tint hover:bg-[#ECD7CC] active:scale-[0.98] px-4 py-3 text-left transition-all duration-100 ease-out"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-terracotta text-on-primary">
              <Trash2 className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[14px] font-semibold text-on-surface">Kosongkan Dompet Ini</p>
              <p className="text-[12px] text-on-surface-variant">Hapus semua pengeluaran & split bill ke Rp 0</p>
            </div>
          </button>

          {isDemoAccount && (
            <button
              type="button"
              onClick={() => {
                onRestoreDemo();
                onClose();
              }}
              className="w-full min-h-[52px] flex items-center gap-3 rounded-[10px] border border-outline bg-background hover:bg-tab-track active:scale-[0.98] px-4 py-3 text-left transition-all duration-100 ease-out"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-espresso text-on-espresso">
                <RotateCcw className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-on-surface">Muat Ulang Data Contoh Bali</p>
                <p className="text-[12px] text-on-surface-variant">
                  Kembalikan Trip Bali · 4 Hari dengan 3 transaksi & 2 split bill
                </p>
              </div>
            </button>
          )}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 text-[13px] font-semibold text-on-surface-variant hover:bg-icon-well hover:text-on-surface active:scale-[0.97] rounded-full transition-all duration-100 ease-out"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}
