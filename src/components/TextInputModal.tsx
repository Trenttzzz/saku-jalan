import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Send, X } from 'lucide-react';
import { DEMO_PROMPTS } from '../utils/seedData';

interface TextInputModalProps {
  isOpen: boolean;
  isProcessing: boolean;
  onClose: () => void;
  onSubmitText: (text: string) => Promise<void>;
}

export function TextInputModal({
  isOpen,
  isProcessing,
  onClose,
  onSubmitText,
}: TextInputModalProps) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      window.setTimeout(() => textareaRef.current?.focus(), 60);
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Tulis catatan pengeluaran terlebih dahulu ya.');
      return;
    }
    setError(null);
    await onSubmitText(trimmed);
    setText('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="text-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1C1B18]/45 p-0 sm:p-4"
    >
      <div className="animate-surface-enter w-full sm:max-w-lg rounded-t-[18px] sm:rounded-[14px] bg-surface border border-outline p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="text-modal-title"
              className="font-display text-[17px] leading-[22px] font-semibold tracking-[-0.015em] text-on-surface"
            >
              Catat Lewat Teks
            </h2>
            <p className="text-[13px] leading-[18px] text-on-surface-variant mt-1">
              Tulis santai saja—bisa multi-item, ralat harga, atau patungan teman.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            aria-label="Tutup jendela ketik pengeluaran"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full bg-icon-well text-on-surface-variant hover:text-on-surface active:scale-[0.97] transition-all duration-100 ease-out"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label htmlFor="manual-expense-text" className="sr-only">
              Catatan pengeluaran
            </label>
            <textarea
              ref={textareaRef}
              id="manual-expense-text"
              rows={3}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Contoh: Tadi beli es kopi 25rb eh salah 28rb ding, sama bayar parkir 10rb cash"
              className="w-full rounded-[10px] border border-outline bg-background px-4 py-3 text-[14px] leading-[20px] text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface focus:border-primary focus:outline-none resize-none transition-colors duration-100 ease-out"
            />
          </div>

          {error && (
            <p role="alert" className="text-[13px] font-medium text-terracotta">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-1.5">
            {DEMO_PROMPTS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setText(preset.text);
                  setError(null);
                }}
                className="rounded-full border border-outline bg-icon-well hover:bg-sage-tint hover:text-primary hover:border-primary/30 px-3 py-1.5 text-[12px] font-medium text-on-surface-variant active:scale-[0.97] transition-all duration-100 ease-out"
              >
                Isi contoh: {preset.shortHint}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="min-h-[44px] px-4 py-2 text-[13px] font-semibold text-on-surface-variant hover:bg-icon-well hover:text-on-surface active:scale-[0.97] rounded-full transition-all duration-100 ease-out"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 text-[13px] sm:text-[14px] font-semibold text-on-primary bg-primary hover:bg-[#153527] active:scale-[0.97] disabled:opacity-60 rounded-full transition-all duration-100 ease-out"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Catat dengan AI</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
