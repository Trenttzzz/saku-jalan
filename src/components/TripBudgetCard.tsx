import React, { useEffect, useState } from 'react';
import { Check, MessageSquareQuote, Pencil, X } from 'lucide-react';
import { BudgetMetrics } from '../types';
import { formatIDR, formatNumericInputIDR, formatWalletDisplayName } from '../utils/finance';

interface TripBudgetCardProps {
  walletName: string;
  durationNote: string;
  budgetLimit: number;
  metrics: BudgetMetrics;
  aiFeedback: string;
  lastTranscript: string | null;
  isProcessing: boolean;
  onUpdateWallet: (name: string, budgetLimit: number, durationNote: string) => void;
}

export function TripBudgetCard({
  walletName,
  durationNote,
  budgetLimit,
  metrics,
  aiFeedback,
  lastTranscript,
  isProcessing,
  onUpdateWallet,
}: TripBudgetCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(walletName);
  const [draftDuration, setDraftDuration] = useState(durationNote);
  const [draftBudget, setDraftBudget] = useState(String(budgetLimit));
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEditing) {
      setDraftName(walletName);
      setDraftDuration(durationNote);
      setDraftBudget(String(budgetLimit));
      setValidationError(null);
    }
  }, [walletName, durationNote, budgetLimit, isEditing]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = draftName.trim();
    const numericBudget = Number(draftBudget.replace(/[^\d]/g, ''));

    if (!cleanedName) {
      setValidationError('Nama dompet atau trip tidak boleh kosong.');
      return;
    }
    if (!Number.isFinite(numericBudget) || numericBudget < 10000) {
      setValidationError('Masukkan total budget minimal Rp 10.000.');
      return;
    }

    onUpdateWallet(cleanedName, numericBudget, draftDuration.trim());
    setIsEditing(false);
    setValidationError(null);
  };

  const displayTitle = formatWalletDisplayName(walletName, durationNote);

  const progressColor =
    metrics.status === 'danger'
      ? 'bg-terracotta'
      : metrics.status === 'warning'
        ? 'bg-ochre'
        : 'bg-primary';

  const statusTextColor =
    metrics.status === 'danger'
      ? 'text-terracotta'
      : metrics.status === 'warning'
        ? 'text-[#966A20]'
        : 'text-primary';

  const isOverBudget = metrics.remainingBudget < 0;

  return (
    <section
      aria-label="Ringkasan Budget Liburan"
      className="bg-surface rounded-[14px] border border-outline p-5"
    >
      {isEditing ? (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[17px] leading-[22px] font-semibold tracking-[-0.015em] text-on-surface">
              Atur Detail Dompet
            </h2>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              aria-label="Batal ubah detail dompet"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full text-on-surface-variant hover:bg-icon-well hover:text-on-surface active:scale-[0.97] transition-all duration-100 ease-out"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="trip-name-input"
                className="block text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase mb-1.5"
              >
                Nama Dompet / Trip
              </label>
              <input
                id="trip-name-input"
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Misal: Trip Bali"
                className="w-full rounded-[10px] border border-outline bg-background px-3.5 py-2.5 text-[14px] font-medium text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface focus:border-primary focus:outline-none transition-colors duration-100 ease-out"
              />
            </div>

            <div>
              <label
                htmlFor="trip-duration-input"
                className="block text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase mb-1.5"
              >
                Durasi / Catatan (Opsional)
              </label>
              <input
                id="trip-duration-input"
                type="text"
                value={draftDuration}
                onChange={(e) => setDraftDuration(e.target.value)}
                placeholder="Misal: 4 Hari"
                className="w-full rounded-[10px] border border-outline bg-background px-3.5 py-2.5 text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface focus:border-primary focus:outline-none transition-colors duration-100 ease-out"
              />
            </div>

            <div>
              <label
                htmlFor="trip-budget-input"
                className="block text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase mb-1.5"
              >
                Target Budget (IDR)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-[14px] font-medium text-on-surface-variant">
                  Rp
                </span>
                <input
                  id="trip-budget-input"
                  type="text"
                  inputMode="numeric"
                  value={formatNumericInputIDR(draftBudget)}
                  onChange={(e) => setDraftBudget(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="2.500.000"
                  className="w-full rounded-[10px] border border-outline bg-background pl-10 pr-3.5 py-2.5 font-mono text-[14px] font-medium tabular-nums text-on-surface focus:bg-surface focus:border-primary focus:outline-none transition-colors duration-100 ease-out"
                />
              </div>
            </div>
          </div>

          {validationError && (
            <p role="alert" className="text-[13px] font-medium text-terracotta">
              {validationError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 text-[13px] font-semibold text-on-surface-variant rounded-full hover:bg-icon-well hover:text-on-surface active:scale-[0.97] transition-all duration-100 ease-out min-h-[40px]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 text-[13px] font-semibold text-on-primary bg-primary hover:bg-[#153527] active:scale-[0.97] rounded-full transition-all duration-100 ease-out min-h-[40px]"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Simpan</span>
            </button>
          </div>
        </form>
      ) : (
        <div>
          {/* Trip Header Row */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase">
                Dompet Aktif
              </p>
              <h1 className="font-display text-[22px] leading-[28px] font-bold tracking-[-0.02em] text-on-surface truncate mt-1">
                {displayTitle}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              aria-label="Edit nama trip dan total budget"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-semibold text-on-surface-variant hover:text-on-surface bg-icon-well hover:bg-tab-track active:scale-[0.97] rounded-full transition-all duration-100 ease-out whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          </div>

          {/* Primary Focal Metric (IBM Plex Mono Receipt Precision) */}
          <div className="mt-5">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1.5">
              <div>
                <p className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase">
                  {isOverBudget ? 'Melebihi Budget' : 'Sisa Budget Liburan'}
                </p>
                <p
                  data-testid="remaining-budget"
                  className={`font-mono text-[32px] leading-[38px] sm:text-[36px] sm:leading-[42px] font-semibold tracking-[-0.03em] tabular-nums mt-1 ${
                    isOverBudget ? 'text-terracotta' : 'text-on-surface'
                  }`}
                >
                  {formatIDR(metrics.remainingBudget)}
                </p>
              </div>
              <div className="flex items-center gap-1.5 sm:block sm:text-right pb-0.5">
                <p className={`text-[12px] font-semibold ${statusTextColor}`}>
                  {metrics.statusLabel} · <span className="font-mono tabular-nums">{metrics.percentUsed}%</span>
                </p>
                <span aria-hidden="true" className="text-outline sm:hidden">·</span>
                <p className="font-mono text-[12px] leading-[16px] text-on-surface-variant tabular-nums sm:mt-0.5">
                  dari {formatIDR(budgetLimit)}
                </p>
              </div>
            </div>

            {/* Flat Tactile Progress Track */}
            <div className="mt-4">
              <div
                role="progressbar"
                aria-label="Persentase pemakaian budget"
                aria-valuenow={metrics.percentUsed}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 w-full rounded-full bg-track overflow-hidden"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ease-out ${progressColor}`}
                  style={{ width: `${metrics.clampedPercent}%` }}
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[12px] leading-[16px] text-on-surface-variant">
                <span className="tabular-nums">
                  Terpakai{' '}
                  <strong data-testid="total-spent" className="font-mono font-medium text-on-surface">
                    {formatIDR(metrics.totalSpent)}
                  </strong>
                </span>
                <span className="tabular-nums">
                  Limit{' '}
                  <strong data-testid="budget-limit" className="font-mono font-medium text-on-surface">
                    {formatIDR(budgetLimit)}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Soft Sage AI Budget Pacing Callout */}
          <div className="mt-5 pt-4 border-t border-tab-track">
            <div
              data-testid="ai-feedback-banner"
              className="rounded-[10px] bg-sage-tint border border-primary/12 px-3.5 py-3"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
                  <MessageSquareQuote className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-sage-tint uppercase">
                    Catatan Pacing
                  </p>
                  <p className="mt-1 text-[13px] leading-[19px] text-on-surface">
                    {isProcessing ? 'Lagi ngitung ulang pacing budget kamu...' : aiFeedback}
                  </p>
                  {lastTranscript && !isProcessing && (
                    <p className="mt-1.5 text-[12px] leading-[16px] text-on-sage-tint/80 italic truncate">
                      “{lastTranscript}”
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
