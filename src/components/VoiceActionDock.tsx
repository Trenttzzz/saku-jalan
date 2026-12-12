import { Keyboard, Loader2, Mic, Square, X } from 'lucide-react';
import { DEMO_PROMPTS, DemoPromptPreset } from '../utils/seedData';

interface VoiceActionDockProps {
  isRecording: boolean;
  isProcessing: boolean;
  durationSeconds: number;
  audioLevels: number[];
  onStartRecording: () => void;
  onStopRecording: () => void;
  onCancelRecording: () => void;
  onOpenTextModal: () => void;
  onRunDemoPrompt: (preset: DemoPromptPreset) => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function VoiceActionDock({
  isRecording,
  isProcessing,
  durationSeconds,
  audioLevels,
  onStartRecording,
  onStopRecording,
  onCancelRecording,
  onOpenTextModal,
  onRunDemoPrompt,
}: VoiceActionDockProps) {
  return (
    <div
      data-testid="voice-action-dock"
      className="fixed bottom-0 left-0 right-0 z-30 bg-background border-t border-outline px-4 sm:px-6 pt-2.5 pb-3"
    >
      <div className="mx-auto max-w-xl flex flex-col items-center gap-2">
        {/* Tactile 1-click Try Demo chips */}
        {!isRecording && !isProcessing && (
          <div className="flex items-center justify-center gap-2 max-w-full overflow-x-auto">
            {DEMO_PROMPTS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onRunDemoPrompt(preset)}
                className="inline-flex items-center gap-1.5 rounded-full border border-outline bg-surface px-3 py-1 text-[12px] leading-[16px] font-medium text-on-surface-variant hover:border-primary/40 hover:bg-sage-tint hover:text-primary active:scale-[0.97] transition-all duration-100 ease-out whitespace-nowrap shrink-0"
              >
                <span>{preset.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Flat Hardware-Inspired Tactile Voice Control Bar (Zero shadows, zero blur) */}
        <div className="w-full rounded-full border border-outline bg-surface px-2 py-1.5">
          {isProcessing ? (
            <div
              role="status"
              aria-live="polite"
              data-testid="processing-indicator"
              className="flex items-center justify-center gap-3 h-11 px-4 text-[14px] font-semibold text-primary"
            >
              <Loader2 className="w-4.5 h-4.5 animate-spin shrink-0" />
              <span>Gemini lagi mencerna suaramu...</span>
            </div>
          ) : isRecording ? (
            <div className="flex items-center justify-between gap-3 h-11 px-1">
              <button
                type="button"
                onClick={onCancelRecording}
                aria-label="Batalkan rekaman suara"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full bg-icon-well text-on-surface-variant hover:text-on-surface active:scale-[0.97] transition-all duration-100 ease-out shrink-0"
              >
                <X className="w-4.5 h-4.5" />
              </button>

              {/* Live Field-Recorder Waveform + IBM Plex Mono Timer */}
              <div className="flex items-center justify-center gap-3 flex-1 min-w-0">
                <div className="flex items-center gap-1 h-6" aria-hidden="true">
                  {audioLevels.map((level, idx) => (
                    <span
                      key={idx}
                      className="w-1 rounded-full bg-terracotta transition-transform duration-75"
                      style={{
                        height: '22px',
                        transform: `scaleY(${level})`,
                      }}
                    />
                  ))}
                </div>
                <span
                  data-testid="recording-timer"
                  className="font-mono text-[14px] font-semibold text-terracotta tabular-nums"
                >
                  {formatDuration(durationSeconds)}
                </span>
              </div>

              <button
                type="button"
                onClick={onStopRecording}
                aria-label="Selesai merekam dan catat pengeluaran"
                className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-terracotta hover:bg-[#B24D29] active:scale-[0.97] px-4 py-2 text-[13px] font-semibold text-on-primary transition-all duration-100 ease-out whitespace-nowrap shrink-0"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Selesai</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 h-11">
              <button
                type="button"
                onClick={onOpenTextModal}
                aria-label="Ketik pengeluaran secara manual"
                className="min-h-[44px] inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold text-on-surface-variant hover:bg-icon-well hover:text-on-surface active:scale-[0.97] transition-all duration-100 ease-out whitespace-nowrap shrink-0"
              >
                <Keyboard className="w-4 h-4" />
                <span>Ketik</span>
              </button>

              <button
                type="button"
                onClick={onStartRecording}
                aria-label="Mulai rekam suara pengeluaran"
                className="min-h-[44px] flex-1 max-w-[260px] inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-[#153527] active:scale-[0.97] px-6 py-2 text-[14px] font-semibold text-on-primary transition-all duration-100 ease-out whitespace-nowrap"
              >
                <Mic className="w-4.5 h-4.5 shrink-0" />
                <span>Tekan & Bicara</span>
              </button>

              <div className="hidden sm:flex items-center justify-end px-3.5 font-mono text-[11px] font-medium text-on-surface-variant tracking-[0.04em] whitespace-nowrap shrink-0">
                ID · EN
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
