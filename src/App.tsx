import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  HelpCircle,
  LogOut,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AuthSession,
  Expense,
  ParseExpenseResponse,
  SplitBillEntry,
  UserAccountData,
  Wallet,
} from './types';
import {
  computeBudgetMetrics,
  computeCategoryBreakdown,
  computeSplitBillSummary,
  formatWalletDisplayName,
} from './utils/finance';
import {
  createEmptyWalletContent,
  createNewWallet,
  DEMO_ACCOUNT_EMAIL,
  DemoPromptPreset,
} from './utils/seedData';
import {
  loadAccountData,
  loadSession,
  resetDemoAccountData,
  saveAccountData,
  saveSession,
} from './utils/storage';
import { parseExpenseWithGemini } from './utils/api';
import { useVoiceRecorder } from './hooks/useVoiceRecorder';
import { LoginScreen } from './components/LoginScreen';
import { OnboardingModal } from './components/OnboardingModal';
import { WalletSwitcherModal } from './components/WalletSwitcherModal';
import { CreateWalletModal } from './components/CreateWalletModal';
import { TripBudgetCard } from './components/TripBudgetCard';
import { ExpenseList } from './components/ExpenseList';
import { SplitBillList } from './components/SplitBillList';
import { VoiceActionDock } from './components/VoiceActionDock';
import { TextInputModal } from './components/TextInputModal';
import { ResetModal } from './components/ResetModal';
import { Toast, ToastMessage } from './components/Toast';
import { SakuJalanLogo } from './components/SakuJalanLogo';

type ActiveTab = 'expenses' | 'splitbills';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getInitialSession(): AuthSession | null {
  const saved = loadSession();
  if (saved) return saved;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const demoSession: AuthSession = { email: DEMO_ACCOUNT_EMAIL, isDemo: true };
      saveSession(demoSession);
      return demoSession;
    }
  } catch {
    // Ignore URL parsing errors
  }
  return null;
}

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(() => getInitialSession());
  const [accountData, setAccountData] = useState<UserAccountData | null>(() => {
    const initial = getInitialSession();
    return initial ? loadAccountData(initial.email, initial.isDemo) : null;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('expenses');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isTextModalOpen, setIsTextModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isWalletSwitcherOpen, setIsWalletSwitcherOpen] = useState(false);
  const [isCreateWalletOpen, setIsCreateWalletOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isSettingsMenuOpen, setIsSettingsMenuOpen] = useState(false);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const settingsMenuRef = useRef<HTMLDivElement | null>(null);

  const {
    isRecording,
    durationSeconds,
    audioLevels,
    recorderError,
    clearRecorderError,
    startRecording,
    stopRecording,
    cancelRecording,
  } = useVoiceRecorder();

  // Persist account data on every update
  useEffect(() => {
    if (accountData) {
      saveAccountData(accountData);
    }
  }, [accountData]);

  // Trigger first-time onboarding per account
  useEffect(() => {
    if (accountData && !accountData.hasSeenOnboarding) {
      setIsOnboardingOpen(true);
    }
  }, [accountData?.email, accountData?.hasSeenOnboarding]);

  // Close settings dropdown on outside click or Escape
  useEffect(() => {
    if (!isSettingsMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsMenuRef.current && !settingsMenuRef.current.contains(event.target as Node)) {
        setIsSettingsMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSettingsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSettingsMenuOpen]);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), type, message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4200);
  }, []);

  useEffect(() => {
    if (recorderError) {
      showToast('error', recorderError);
      clearRecorderError();
    }
  }, [recorderError, clearRecorderError, showToast]);

  const activeWallet: Wallet | null = useMemo(() => {
    if (!accountData || accountData.wallets.length === 0) return null;
    return (
      accountData.wallets.find((w) => w.id === accountData.activeWalletId) ??
      accountData.wallets[0]
    );
  }, [accountData]);

  const activeWalletTitle = useMemo(() => {
    if (!activeWallet) return 'SakuJalan';
    return formatWalletDisplayName(activeWallet.name, activeWallet.durationNote);
  }, [activeWallet]);

  const metrics = useMemo(
    () =>
      activeWallet
        ? computeBudgetMetrics(activeWallet.expenses, activeWallet.budgetLimit)
        : computeBudgetMetrics([], 0),
    [activeWallet],
  );

  const breakdown = useMemo(
    () => (activeWallet ? computeCategoryBreakdown(activeWallet.expenses) : []),
    [activeWallet],
  );

  const splitSummary = useMemo(
    () =>
      activeWallet
        ? computeSplitBillSummary(activeWallet.splitBills)
        : { unpaidTotal: 0, paidTotal: 0, unpaidCount: 0, paidCount: 0 },
    [activeWallet],
  );

  const updateActiveWallet = useCallback((updater: (wallet: Wallet) => Wallet) => {
    setAccountData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        wallets: prev.wallets.map((w) => (w.id === prev.activeWalletId ? updater(w) : w)),
      };
    });
  }, []);

  // Auth Handlers
  const handleLoginEmail = (email: string) => {
    const normalized = email.trim().toLowerCase();
    const newSession: AuthSession = { email: normalized, isDemo: false };
    saveSession(newSession);
    const loaded = loadAccountData(normalized, false);
    setSession(newSession);
    setAccountData(loaded);
    setActiveTab('expenses');
    showToast('success', `Selamat datang, ${loaded.displayName}!`);
  };

  const handleLoginDemo = () => {
    const demoSession: AuthSession = { email: DEMO_ACCOUNT_EMAIL, isDemo: true };
    saveSession(demoSession);
    const loaded = loadAccountData(DEMO_ACCOUNT_EMAIL, true);
    setSession(demoSession);
    setAccountData(loaded);
    setActiveTab('expenses');
    showToast('success', 'Masuk ke Akun Demo Trip Bali · 4 Hari!');
  };

  const handleLogout = () => {
    cancelRecording();
    saveSession(null);
    setSession(null);
    setAccountData(null);
    setIsSettingsMenuOpen(false);
    setIsOnboardingOpen(false);
    setIsWalletSwitcherOpen(false);
    setIsCreateWalletOpen(false);
    setIsTextModalOpen(false);
    setIsResetModalOpen(false);
  };

  const handleCompleteOnboarding = () => {
    setIsOnboardingOpen(false);
    setAccountData((prev) => (prev ? { ...prev, hasSeenOnboarding: true } : prev));
  };

  // Multi-Wallet Handlers
  const handleSelectWallet = (walletId: string) => {
    setAccountData((prev) => {
      if (!prev) return prev;
      const target = prev.wallets.find((w) => w.id === walletId);
      if (!target) return prev;
      showToast('success', `Beralih ke ${formatWalletDisplayName(target.name, target.durationNote)}`);
      return { ...prev, activeWalletId: walletId };
    });
    setActiveTab('expenses');
  };

  const handleCreateWallet = (input: {
    name: string;
    budgetLimit: number;
    durationNote: string;
  }) => {
    const created = createNewWallet(input);
    setAccountData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        wallets: [created, ...prev.wallets],
        activeWalletId: created.id,
      };
    });
    setActiveTab('expenses');
    showToast('success', `Dompet "${formatWalletDisplayName(created.name, created.durationNote)}" dibuat!`);
  };

  const handleDeleteWallet = (walletId: string) => {
    setAccountData((prev) => {
      if (!prev || prev.wallets.length <= 1) return prev;
      const remaining = prev.wallets.filter((w) => w.id !== walletId);
      const nextActive =
        prev.activeWalletId === walletId ? remaining[0].id : prev.activeWalletId;
      return {
        ...prev,
        wallets: remaining,
        activeWalletId: nextActive,
      };
    });
    showToast('success', 'Dompet dihapus.');
  };

  // Gemini Parsing & Expense Handlers
  const applyParsedResult = useCallback(
    (result: ParseExpenseResponse) => {
      const nowIso = new Date().toISOString();
      const newExpenses: Expense[] = result.expenses.map((draft) => ({
        id: createId('exp'),
        item: draft.item,
        amount: draft.amount,
        category: draft.category,
        paymentMethod: draft.paymentMethod,
        createdAt: nowIso,
        isSplitBill: draft.isSplitBill,
        totalBillAmount: draft.totalBillAmount,
        note: draft.note || undefined,
      }));

      const linkedExpenseId = newExpenses.find((e) => e.isSplitBill)?.id;
      const newSplitBills: SplitBillEntry[] = result.splitBills.map((draft) => ({
        id: createId('split'),
        friendName: draft.friendName,
        item: draft.item,
        amountOwed: draft.amountOwed,
        totalBill: draft.totalBill,
        isPaid: false,
        createdAt: nowIso,
        linkedExpenseId,
      }));

      updateActiveWallet((prev) => ({
        ...prev,
        expenses: [...newExpenses, ...prev.expenses],
        splitBills: [...newSplitBills, ...prev.splitBills],
        aiFeedback: result.budgetFeedback || prev.aiFeedback,
        lastTranscript: result.transcript || prev.lastTranscript,
      }));

      const expCount = newExpenses.length;
      const splitCount = newSplitBills.length;

      if (expCount === 0 && splitCount === 0) {
        showToast('error', 'Tidak ditemukan nominal pengeluaran. Coba sebutkan item dan harganya ya.');
        return;
      }

      if (expCount > 0 && splitCount > 0) {
        showToast('success', `${expCount} pengeluaran & ${splitCount} tagihan split bill ditambahkan!`);
      } else if (splitCount > 0) {
        showToast('success', `${splitCount} tagihan split bill berhasil dicatat!`);
        setActiveTab('splitbills');
      } else {
        showToast('success', `${expCount} pengeluaran berhasil dicatat!`);
      }
    },
    [updateActiveWallet, showToast],
  );

  const processInput = useCallback(
    async (payload: { audioBase64?: string; mimeType?: string; text?: string }) => {
      if (!activeWallet) return;
      setIsProcessing(true);
      try {
        const result = await parseExpenseWithGemini({
          ...payload,
          tripName: activeWalletTitle,
          budgetLimit: activeWallet.budgetLimit,
          currentSpent: metrics.totalSpent,
        });
        applyParsedResult(result);
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Gagal memproses catatan dengan Gemini.';
        showToast('error', message);
      } finally {
        setIsProcessing(false);
      }
    },
    [activeWallet, activeWalletTitle, metrics.totalSpent, applyParsedResult, showToast],
  );

  const handleStartRecording = async () => {
    try {
      await startRecording();
    } catch {
      // Error toast surfaced via recorderError effect
    }
  };

  const handleStopRecording = async () => {
    const recorded = await stopRecording();
    if (!recorded || !recorded.base64) {
      showToast('error', 'Rekaman terlalu singkat. Coba tekan dan bicara sedikit lebih jelas.');
      return;
    }
    await processInput({
      audioBase64: recorded.base64,
      mimeType: recorded.mimeType,
    });
  };

  const handleRunDemoPrompt = async (preset: DemoPromptPreset) => {
    if (isProcessing || isRecording) return;
    await processInput({ text: preset.text });
  };

  const handleSubmitText = async (text: string) => {
    await processInput({ text });
  };

  const handleUpdateWalletDetails = (name: string, budgetLimit: number, durationNote: string) => {
    updateActiveWallet((prev) => ({
      ...prev,
      name,
      budgetLimit,
      durationNote,
    }));
    showToast('success', 'Detail dompet dan target budget diperbarui.');
  };

  const handleDeleteExpense = (id: string) => {
    updateActiveWallet((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
    showToast('success', 'Pengeluaran dihapus.');
  };

  const handleToggleSplitPaid = (id: string) => {
    updateActiveWallet((prev) => ({
      ...prev,
      splitBills: prev.splitBills.map((b) => (b.id === id ? { ...b, isPaid: !b.isPaid } : b)),
    }));
  };

  const handleDeleteSplitBill = (id: string) => {
    updateActiveWallet((prev) => ({
      ...prev,
      splitBills: prev.splitBills.filter((b) => b.id !== id),
    }));
    showToast('success', 'Catatan split bill dihapus.');
  };

  const handleClearCurrentWallet = () => {
    updateActiveWallet((prev) => createEmptyWalletContent(prev));
    showToast('success', 'Semua catatan pada dompet ini dikosongkan.');
  };

  const handleRestoreDemo = () => {
    const freshDemo = resetDemoAccountData(true);
    setAccountData(freshDemo);
    setActiveTab('expenses');
    showToast('success', 'Data contoh Trip Bali dimuat ulang.');
  };

  // Show Lightweight Login Screen when not authenticated
  if (!session || !accountData || !activeWallet) {
    return (
      <>
        <Toast toast={toast} onDismiss={() => setToast(null)} />
        <LoginScreen onLoginEmail={handleLoginEmail} onLoginDemo={handleLoginDemo} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-background">
      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {/* Warm Daylight Flat Editorial Header with Wallet Pill Switcher + Help (?) + Settings Menu */}
      <header className="w-full border-b border-outline bg-surface">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Left: Bespoke Logo + Interactive Multi-Wallet Pill Selector */}
          <div className="flex items-center gap-2.5 min-w-0">
            <SakuJalanLogo />
            <button
              type="button"
              data-testid="wallet-switcher-trigger"
              onClick={() => setIsWalletSwitcherOpen(true)}
              aria-label={`Pilih atau buat dompet baru, aktif saat ini ${activeWalletTitle}`}
              className="min-h-[40px] max-w-[215px] sm:max-w-[300px] inline-flex items-center gap-1.5 rounded-full border border-outline bg-background hover:bg-icon-well active:scale-[0.97] px-3.5 py-1.5 text-[13px] sm:text-[14px] font-semibold text-on-surface transition-all duration-100 ease-out"
            >
              <span className="truncate">{activeWalletTitle}</span>
              <ChevronDown className="w-4 h-4 text-on-surface-variant shrink-0" />
            </button>
          </div>

          {/* Right: Help (?) Button + Settings Dropdown Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsOnboardingOpen(true)}
              aria-label="Buka panduan penggunaan"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full border border-outline bg-surface text-on-surface-variant hover:bg-icon-well hover:text-on-surface active:scale-[0.97] transition-all duration-100 ease-out"
            >
              <HelpCircle className="w-4.5 h-4.5" />
            </button>

            <div className="relative" ref={settingsMenuRef}>
              <button
                type="button"
                onClick={() => setIsSettingsMenuOpen((prev) => !prev)}
                aria-expanded={isSettingsMenuOpen}
                aria-haspopup="menu"
                aria-label="Menu pengaturan dan akun"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full border border-outline bg-surface text-on-surface-variant hover:bg-icon-well hover:text-on-surface active:scale-[0.97] transition-all duration-100 ease-out"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>

              {isSettingsMenuOpen && (
                <div
                  role="menu"
                  aria-label="Pengaturan SakuJalan"
                  className="animate-surface-enter absolute right-0 mt-2 w-60 rounded-[14px] border border-outline bg-surface py-1.5 z-40"
                >
                  <div className="px-4 py-2.5 border-b border-tab-track">
                    <p className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase">
                      {accountData.isDemo ? 'Mode Simulasi' : 'Akun Lokal'}
                    </p>
                    <p className="mt-0.5 text-[13px] font-semibold text-on-surface truncate">
                      {accountData.isDemo ? 'Akun Demo · SakuJalan' : accountData.email}
                    </p>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsSettingsMenuOpen(false);
                        setIsCreateWalletOpen(true);
                      }}
                      className="w-full min-h-[42px] flex items-center gap-2.5 px-4 py-2 text-[13px] font-medium text-on-surface hover:bg-icon-well text-left transition-colors duration-100 ease-out"
                    >
                      <Plus className="w-4 h-4 text-primary" />
                      <span>Buat Dompet Baru</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsSettingsMenuOpen(false);
                        setIsOnboardingOpen(true);
                      }}
                      className="w-full min-h-[42px] flex items-center gap-2.5 px-4 py-2 text-[13px] font-medium text-on-surface hover:bg-icon-well text-left transition-colors duration-100 ease-out"
                    >
                      <HelpCircle className="w-4 h-4 text-on-surface-variant" />
                      <span>Panduan Singkat</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsSettingsMenuOpen(false);
                        setIsResetModalOpen(true);
                      }}
                      className="w-full min-h-[42px] flex items-center gap-2.5 px-4 py-2 text-[13px] font-medium text-on-surface hover:bg-icon-well text-left transition-colors duration-100 ease-out"
                    >
                      <RotateCcw className="w-4 h-4 text-on-surface-variant" />
                      <span>Reset Data Dompet</span>
                    </button>
                  </div>

                  <div className="border-t border-tab-track pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full min-h-[42px] flex items-center gap-2.5 px-4 py-2 text-[13px] font-semibold text-terracotta hover:bg-terracotta-tint text-left transition-colors duration-100 ease-out"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Keluar / Ganti Akun</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Responsive Warm Oat Canvas */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 pb-36">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Left Column (Top on Mobile): Trip Budget Summary + AI Pacing Callout */}
          <div className="lg:col-span-5 space-y-4">
            <TripBudgetCard
              walletName={activeWallet.name}
              durationNote={activeWallet.durationNote}
              budgetLimit={activeWallet.budgetLimit}
              metrics={metrics}
              aiFeedback={activeWallet.aiFeedback}
              lastTranscript={activeWallet.lastTranscript}
              isProcessing={isProcessing}
              onUpdateWallet={handleUpdateWalletDetails}
            />

            {/* Editorial Field-Notes Card on Desktop */}
            <aside className="hidden lg:block rounded-[14px] bg-surface border border-outline p-5">
              <h2 className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase">
                Panduan Catat Suara
              </h2>
              <ul className="mt-3 space-y-2.5 text-[13px] leading-[18px] text-on-surface-variant">
                <li>
                  <strong className="font-semibold text-on-surface">Ralat langsung:</strong>{' '}
                  “Beli kopi 25rb, eh salah 28rb ding, sama bensin 50rb pakai QRIS”
                </li>
                <li>
                  <strong className="font-semibold text-on-surface">Patungan otomatis:</strong>{' '}
                  “Bayarin makan siang 240 ribu berempat sama Budi, Ani, Raka”
                </li>
                <li>
                  <strong className="font-semibold text-on-surface">Multi-dompet:</strong>{' '}
                  Klik nama dompet di kiri atas untuk berpindah trip atau buat dompet baru.
                </li>
              </ul>
            </aside>
          </div>

          {/* Right Column (Middle on Mobile): Receipt-Style Tabbed Ledger */}
          <div className="lg:col-span-7">
            <section className="rounded-[14px] bg-surface border border-outline overflow-hidden">
              {/* Pill-Rounded Segmented Tab Track */}
              <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-tab-track">
                <div
                  role="tablist"
                  aria-label="Kategori pencatatan"
                  className="grid grid-cols-2 gap-1 rounded-full bg-tab-track p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    id="tab-expenses"
                    aria-selected={activeTab === 'expenses'}
                    aria-controls="panel-expenses"
                    onClick={() => setActiveTab('expenses')}
                    className={`min-h-[40px] flex items-center justify-center gap-2 rounded-full px-3 py-2 text-[13px] sm:text-[14px] font-semibold active:scale-[0.98] transition-all duration-100 ease-out whitespace-nowrap ${
                      activeTab === 'expenses'
                        ? 'bg-surface text-on-surface border border-outline'
                        : 'text-on-surface-variant hover:text-on-surface border border-transparent'
                    }`}
                  >
                    <span>Pengeluaran</span>
                    <span
                      className={`font-mono text-[12px] tabular-nums ${
                        activeTab === 'expenses' ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      {activeWallet.expenses.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    id="tab-splitbills"
                    aria-selected={activeTab === 'splitbills'}
                    aria-controls="panel-splitbills"
                    onClick={() => setActiveTab('splitbills')}
                    className={`min-h-[40px] flex items-center justify-center gap-2 rounded-full px-3 py-2 text-[13px] sm:text-[14px] font-semibold active:scale-[0.98] transition-all duration-100 ease-out whitespace-nowrap ${
                      activeTab === 'splitbills'
                        ? 'bg-surface text-on-surface border border-outline'
                        : 'text-on-surface-variant hover:text-on-surface border border-transparent'
                    }`}
                  >
                    <span>Split Bill</span>
                    <span
                      className={`font-mono text-[12px] tabular-nums ${
                        splitSummary.unpaidCount > 0 ? 'text-terracotta font-semibold' : 'text-on-surface-variant'
                      }`}
                    >
                      {splitSummary.unpaidCount > 0
                        ? `${splitSummary.unpaidCount} belum`
                        : activeWallet.splitBills.length}
                    </span>
                  </button>
                </div>
              </div>

              {/* Tab Panels */}
              {activeTab === 'expenses' ? (
                <div
                  role="tabpanel"
                  id="panel-expenses"
                  aria-labelledby="tab-expenses"
                >
                  <ExpenseList
                    expenses={activeWallet.expenses}
                    breakdown={breakdown}
                    onDeleteExpense={handleDeleteExpense}
                  />
                </div>
              ) : (
                <div
                  role="tabpanel"
                  id="panel-splitbills"
                  aria-labelledby="tab-splitbills"
                >
                  <SplitBillList
                    tripName={activeWalletTitle}
                    splitBills={activeWallet.splitBills}
                    onTogglePaid={handleToggleSplitPaid}
                    onDeleteSplitBill={handleDeleteSplitBill}
                    onCopySuccess={(msg) => showToast('success', msg)}
                  />
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* Flat Warm Daylight Voice Control Deck */}
      <VoiceActionDock
        isRecording={isRecording}
        isProcessing={isProcessing}
        durationSeconds={durationSeconds}
        audioLevels={audioLevels}
        onStartRecording={handleStartRecording}
        onStopRecording={handleStopRecording}
        onCancelRecording={cancelRecording}
        onOpenTextModal={() => setIsTextModalOpen(true)}
        onRunDemoPrompt={handleRunDemoPrompt}
      />

      <TextInputModal
        isOpen={isTextModalOpen}
        isProcessing={isProcessing}
        onClose={() => setIsTextModalOpen(false)}
        onSubmitText={handleSubmitText}
      />

      <WalletSwitcherModal
        isOpen={isWalletSwitcherOpen}
        wallets={accountData.wallets}
        activeWalletId={activeWallet.id}
        onClose={() => setIsWalletSwitcherOpen(false)}
        onSelectWallet={handleSelectWallet}
        onOpenCreateWallet={() => setIsCreateWalletOpen(true)}
        onDeleteWallet={handleDeleteWallet}
      />

      <CreateWalletModal
        isOpen={isCreateWalletOpen}
        onClose={() => setIsCreateWalletOpen(false)}
        onCreateWallet={handleCreateWallet}
      />

      <OnboardingModal
        isOpen={isOnboardingOpen}
        onComplete={handleCompleteOnboarding}
      />

      <ResetModal
        isOpen={isResetModalOpen}
        walletTitle={activeWalletTitle}
        isDemoAccount={accountData.isDemo}
        onClose={() => setIsResetModalOpen(false)}
        onClearCurrentWallet={handleClearCurrentWallet}
        onRestoreDemo={handleRestoreDemo}
      />
    </div>
  );
}
