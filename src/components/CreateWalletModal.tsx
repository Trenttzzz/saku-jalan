import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { computeDailyBudgetGuidance, formatNumericInputIDR } from '../utils/finance';

interface CreateWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateWallet: (input: { name: string; budgetLimit: number; durationNote: string }) => void;
}

const DURATION_PRESETS = ['3 Hari', '4 Hari', '7 Hari', 'Lainnya'] as const;
type DurationChoice = (typeof DURATION_PRESETS)[number];

export function CreateWalletModal({
  isOpen,
  onClose,
  onCreateWallet,
}: CreateWalletModalProps) {
  const [name, setName] = useState('');
  const [budgetRaw, setBudgetRaw] = useState('2000000');
  const [durationChoice, setDurationChoice] = useState<DurationChoice>('3 Hari');
  const [customDuration, setCustomDuration] = useState('');
  const [error, setError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setBudgetRaw('2000000');
      setDurationChoice('3 Hari');
      setCustomDuration('');
      setError(null);
      window.setTimeout(() => nameInputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const numericBudget = Number(budgetRaw.replace(/[^\d]/g, '')) || 0;
  const effectiveDuration =
    durationChoice === 'Lainnya' ? customDuration.trim() : durationChoice;
  const dailyGuidance = computeDailyBudgetGuidance(numericBudget, effectiveDuration);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim();
    if (!cleanedName) {
      setError('Masukkan nama dompet atau trip terlebih dahulu ya.');
      return;
    }
    if (numericBudget < 10000) {
      setError('Masukkan target budget minimal Rp 10.000.');
      return;
    }

    setError(null);
    onCreateWallet({
      name: cleanedName,
      budgetLimit: numericBudget,
      durationNote: effectiveDuration,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-wallet-title"
      data-testid="create-wallet-modal"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1C1B18]/45 p-0 sm:p-4"
    >
      <div className="animate-surface-enter w-full sm:max-w-[440px] rounded-t-[18px] sm:rounded-[14px] bg-surface border border-outline p-5 sm:p-6">
        {/* Mobile grab handle */}
        <div className="sm:hidden mx-auto mb-3 h-1 w-10 rounded-full bg-outline" aria-hidden="true" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="create-wallet-title"
              className="font-display text-[22px] leading-[28px] font-bold tracking-[-0.02em] text-on-surface"
            >
              Buat Dompet Baru
            </h2>
            <p className="mt-1 text-[13px] leading-[18px] text-on-surface-variant">
              Atur batas budget perjalanan agar AI bisa pantau ritme jajanmu.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form buat dompet baru"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full border border-outline bg-surface text-on-surface-variant hover:bg-icon-well hover:text-on-surface active:scale-[0.97] transition-all duration-100 ease-out shrink-0"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Nama Perjalanan / Dompet */}
          <div>
            <label
              htmlFor="new-wallet-name"
              className="block text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase mb-1.5"
            >
              Nama Perjalanan / Dompet
            </label>
            <input
              ref={nameInputRef}
              id="new-wallet-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Misal: Liburan Jogja atau Uang Jajan Bulanan"
              className="w-full rounded-[10px] border border-outline bg-background px-3.5 py-3 text-[14px] font-medium text-on-surface placeholder:text-on-surface-variant/65 focus:bg-surface focus:border-primary focus:outline-none transition-colors duration-100 ease-out"
            />
          </div>

          {/* Target Budget (IDR) */}
          <div>
            <label
              htmlFor="new-wallet-budget"
              className="block text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase mb-1.5"
            >
              Target Budget (IDR)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-[16px] font-medium text-on-surface-variant">
                Rp
              </span>
              <input
                id="new-wallet-budget"
                type="text"
                inputMode="numeric"
                value={formatNumericInputIDR(budgetRaw)}
                onChange={(e) => {
                  setBudgetRaw(e.target.value.replace(/[^\d]/g, ''));
                  if (error) setError(null);
                }}
                placeholder="2.000.000"
                className="w-full rounded-[10px] border border-outline bg-background pl-11 pr-3.5 py-3 font-mono text-[22px] leading-[28px] font-semibold tracking-[-0.02em] tabular-nums text-on-surface focus:bg-surface focus:border-primary focus:outline-none transition-colors duration-100 ease-out"
              />
            </div>
          </div>

          {/* Durasi / Catatan Singkat */}
          <div>
            <span className="block text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase mb-2">
              Durasi Trip / Catatan (Opsional)
            </span>
            <div className="grid grid-cols-4 gap-2">
              {DURATION_PRESETS.map((preset) => {
                const selected = durationChoice === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDurationChoice(preset)}
                    aria-pressed={selected}
                    className={`min-h-[40px] rounded-full px-2 py-2 text-[13px] font-medium active:scale-[0.97] transition-all duration-100 ease-out whitespace-nowrap ${
                      selected
                        ? 'bg-espresso text-on-espresso border border-espresso'
                        : 'bg-surface text-on-surface border border-outline hover:bg-icon-well'
                    } ${preset !== 'Lainnya' ? 'font-mono text-[12px]' : ''}`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>

            {durationChoice === 'Lainnya' && (
              <div className="mt-2.5">
                <label htmlFor="custom-duration-input" className="sr-only">
                  Catatan durasi kustom
                </label>
                <input
                  id="custom-duration-input"
                  type="text"
                  value={customDuration}
                  onChange={(e) => setCustomDuration(e.target.value)}
                  placeholder="Contoh: 5 Hari, Bulanan, atau Akhir Pekan"
                  className="w-full rounded-[10px] border border-outline bg-background px-3.5 py-2.5 text-[13px] text-on-surface placeholder:text-on-surface-variant/65 focus:bg-surface focus:border-primary focus:outline-none transition-colors duration-100 ease-out"
                />
              </div>
            )}
          </div>

          {/* Live Daily Safe-Pace Callout (Soft Sage Tint) */}
          <div className="rounded-[10px] bg-sage-tint border border-primary/12 px-3.5 py-3 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p className="text-[13px] leading-[18px] text-on-sage-tint">
              {dailyGuidance}
            </p>
          </div>

          {error && (
            <p role="alert" className="text-[13px] font-medium text-terracotta">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-full bg-primary hover:bg-[#153527] active:scale-[0.97] px-5 py-3 text-[14px] font-semibold text-on-primary transition-all duration-100 ease-out"
          >
            Simpan Dompet
          </button>
        </form>
      </div>
    </div>
  );
}
