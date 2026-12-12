import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Mic, TrendingUp, Users, X } from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: () => void;
}

const STEPS = [
  {
    id: 1,
    icon: Mic,
    title: 'Catat Pakai Suara',
    description:
      'Tekan tombol mikrofon lalu ucapkan pengeluaranmu secara santai. SakuJalan otomatis menangkap banyak item sekaligus dan paham jika kamu meralat nominal.',
    exampleLabel: 'Contoh ucapan',
    exampleQuote: '“Beli kopi 25rb, eh salah 28rb ding, sama bensin 50rb pakai QRIS”',
    exampleOutcome: 'Kopi -Rp 28.000 · Bensin -Rp 50.000',
  },
  {
    id: 2,
    icon: Users,
    title: 'Auto Split-Bill',
    description:
      'Nalangin makan bareng teman? Cukup sebutkan total tagihan dan nama mereka. Porsi pribadimu otomatis terpisah, dan tagihan teman siap disalin ke WhatsApp.',
    exampleLabel: 'Contoh ucapan',
    exampleQuote: '“Bayarin makan siang 240rb berempat sama Budi, Ani, Raka”',
    exampleOutcome: 'Porsi kamu Rp 60.000 · Piutang Budi, Ani, Raka @ Rp 60.000',
  },
  {
    id: 3,
    icon: TrendingUp,
    title: 'Pantau Budget Real-time',
    description:
      'Setiap kali mencatat pengeluaran baru, Gemini langsung menghitung sisa budget dompetmu dan memberikan saran pacing santai supaya liburan tetap aman.',
    exampleLabel: 'Saran AI otomatis',
    exampleQuote:
      '“Baru kepakai 30% nih, sisa Rp 1.757.000 masih aman banget buat kulineran sampai pulang!”',
    exampleOutcome: 'Bisa punya banyak dompet sekaligus untuk tiap trip.',
  },
] as const;

export function OnboardingModal({ isOpen, onComplete }: OnboardingModalProps) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setStepIndex(0);
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const step = STEPS[stepIndex];
  const Icon = step.icon;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      data-testid="onboarding-modal"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1C1B18]/45 p-0 sm:p-4"
    >
      <div className="animate-surface-enter w-full sm:max-w-md rounded-t-[18px] sm:rounded-[14px] bg-surface border border-outline p-5 sm:p-6">
        {/* Top Row: Step Counter + Skip/Close */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              data-testid="onboarding-step-counter"
              className="font-mono text-[12px] font-semibold text-primary tabular-nums"
            >
              {stepIndex + 1}/{STEPS.length}
            </span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {STEPS.map((s, idx) => (
                <span
                  key={s.id}
                  className={`h-1.5 rounded-full transition-all duration-100 ease-out ${
                    idx <= stepIndex ? 'w-6 bg-primary' : 'w-3 bg-track'
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onComplete}
            aria-label="Lewati panduan"
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-full bg-icon-well text-on-surface-variant hover:text-on-surface active:scale-[0.97] transition-all duration-100 ease-out"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Content */}
        <div className="mt-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sage-tint text-primary border border-primary/15">
            <Icon className="w-5 h-5" />
          </div>

          <h2
            id="onboarding-title"
            className="mt-4 font-display text-[22px] leading-[28px] font-bold tracking-[-0.02em] text-on-surface"
          >
            {step.title}
          </h2>
          <p className="mt-2 text-[14px] leading-[20px] text-on-surface-variant">
            {step.description}
          </p>

          {/* Soft Sage Example Box */}
          <div className="mt-4 rounded-[10px] bg-sage-tint border border-primary/12 p-3.5">
            <p className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-sage-tint uppercase">
              {step.exampleLabel}
            </p>
            <p className="mt-1.5 text-[13px] leading-[19px] font-medium text-on-surface">
              {step.exampleQuote}
            </p>
            <p className="mt-2 pt-2 border-t border-primary/12 font-mono text-[12px] leading-[16px] text-primary tabular-nums">
              {step.exampleOutcome}
            </p>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="mt-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                aria-label="Langkah sebelumnya"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full bg-icon-well text-on-surface-variant hover:text-on-surface active:scale-[0.97] transition-all duration-100 ease-out"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onComplete}
              className="min-h-[44px] px-3.5 py-2 text-[13px] font-semibold text-on-surface-variant hover:text-on-surface hover:bg-icon-well active:scale-[0.97] rounded-full transition-all duration-100 ease-out"
            >
              Lewati
            </button>
          </div>

          {isLast ? (
            <button
              type="button"
              onClick={onComplete}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-primary hover:bg-[#153527] active:scale-[0.97] px-5 py-2 text-[14px] font-semibold text-on-primary transition-all duration-100 ease-out"
            >
              <Check className="w-4 h-4" />
              <span>Mulai Catat</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIndex((prev) => Math.min(STEPS.length - 1, prev + 1))}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-espresso hover:bg-[#2F2D28] active:scale-[0.97] px-5 py-2 text-[14px] font-semibold text-on-espresso transition-all duration-100 ease-out"
            >
              <span>Lanjut</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
