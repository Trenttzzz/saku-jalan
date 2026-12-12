import { Check, Plus, Trash2, Wallet as WalletIcon, X } from 'lucide-react';
import { Wallet } from '../types';
import { computeBudgetMetrics, formatIDR, formatWalletDisplayName } from '../utils/finance';

interface WalletSwitcherModalProps {
  isOpen: boolean;
  wallets: Wallet[];
  activeWalletId: string;
  onClose: () => void;
  onSelectWallet: (walletId: string) => void;
  onOpenCreateWallet: () => void;
  onDeleteWallet: (walletId: string) => void;
}

export function WalletSwitcherModal({
  isOpen,
  wallets,
  activeWalletId,
  onClose,
  onSelectWallet,
  onOpenCreateWallet,
  onDeleteWallet,
}: WalletSwitcherModalProps) {
  if (!isOpen) {
    return null;
  }

  const canDelete = wallets.length > 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallet-switcher-title"
      data-testid="wallet-switcher-modal"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1C1B18]/45 p-0 sm:p-4"
    >
      <div className="animate-surface-enter w-full sm:max-w-md rounded-t-[18px] sm:rounded-[14px] bg-surface border border-outline p-5 sm:p-6">
        {/* Mobile grab bar */}
        <div className="sm:hidden mx-auto mb-3 h-1 w-10 rounded-full bg-outline" aria-hidden="true" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="wallet-switcher-title"
              className="font-display text-[20px] leading-[26px] font-bold tracking-[-0.02em] text-on-surface"
            >
              Pilih Dompet
            </h2>
            <p className="mt-0.5 text-[13px] leading-[18px] text-on-surface-variant">
              Kelola budget terpisah untuk tiap perjalanan atau kebutuhan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup daftar dompet"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full border border-outline bg-surface text-on-surface-variant hover:bg-icon-well hover:text-on-surface active:scale-[0.97] transition-all duration-100 ease-out"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <ul className="mt-4 space-y-2.5 max-h-[55vh] overflow-y-auto">
          {wallets.map((wallet) => {
            const isActive = wallet.id === activeWalletId;
            const metrics = computeBudgetMetrics(wallet.expenses, wallet.budgetLimit);
            const displayTitle = formatWalletDisplayName(wallet.name, wallet.durationNote);
            const barColor =
              metrics.status === 'danger'
                ? 'bg-terracotta'
                : metrics.status === 'warning'
                  ? 'bg-ochre'
                  : 'bg-primary';

            return (
              <li key={wallet.id} className="flex items-stretch gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSelectWallet(wallet.id);
                    onClose();
                  }}
                  aria-current={isActive ? 'true' : undefined}
                  className={`flex-1 rounded-[10px] border p-3.5 text-left active:scale-[0.99] transition-all duration-100 ease-out ${
                    isActive
                      ? 'bg-sage-tint border-primary/35'
                      : 'bg-background border-outline hover:bg-icon-well'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                          isActive
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface border border-outline text-on-surface-variant'
                        }`}
                      >
                        {isActive ? <Check className="w-3.5 h-3.5" /> : <WalletIcon className="w-3.5 h-3.5" />}
                      </div>
                      <span className="text-[14px] font-semibold text-on-surface truncate">
                        {displayTitle}
                      </span>
                    </div>
                    <span className="font-mono text-[12px] font-medium text-on-surface-variant tabular-nums shrink-0">
                      {metrics.percentUsed}%
                    </span>
                  </div>

                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-track overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${metrics.clampedPercent}%` }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[12px] text-on-surface-variant">
                    <span className="font-mono tabular-nums text-on-surface font-medium">
                      Sisa {formatIDR(metrics.remainingBudget)}
                    </span>
                    <span className="font-mono tabular-nums">
                      Limit {formatIDR(wallet.budgetLimit)}
                    </span>
                  </div>
                </button>

                {canDelete && (
                  <button
                    type="button"
                    onClick={() => onDeleteWallet(wallet.id)}
                    aria-label={`Hapus dompet ${displayTitle}`}
                    className="min-w-[44px] inline-flex items-center justify-center rounded-[10px] border border-outline bg-surface text-on-surface-variant hover:text-terracotta hover:bg-terracotta-tint hover:border-terracotta/30 active:scale-[0.97] transition-all duration-100 ease-out"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenCreateWallet();
          }}
          className="mt-4 w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-[#153527] active:scale-[0.97] px-5 py-2.5 text-[14px] font-semibold text-on-primary transition-all duration-100 ease-out"
        >
          <Plus className="w-4.5 h-4.5" />
          <span>Buat Dompet Baru</span>
        </button>
      </div>
    </div>
  );
}
