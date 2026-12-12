import { UserAccountData, Wallet } from '../types';
import { computeDailyBudgetGuidance } from './finance';

export const DEMO_ACCOUNT_EMAIL = 'demo@sakujalan.id';

export interface DemoPromptPreset {
  id: string;
  label: string;
  shortHint: string;
  text: string;
}

export const DEMO_PROMPTS: DemoPromptPreset[] = [
  {
    id: 'ralat-multi',
    label: 'Test: Ralat & Multi-Item',
    shortHint: 'Kopi ralat + Bensin QRIS',
    text: 'Tadi beli kopi 25 ribu, eh salah 28 ribu ding, sama beli bensin 50 ribu pakai QRIS',
  },
  {
    id: 'patungan-teman',
    label: 'Test: Patungan Teman',
    shortHint: 'Makan siang berempat',
    text: 'Aku bayarin makan siang total 240 ribu buat berempat sama Budi, Ani, Raka pakai kartu',
  },
];

export function createDemoBaliWallet(): Wallet {
  const now = Date.now();
  return {
    id: 'wallet-bali-demo',
    name: 'Trip Bali',
    durationNote: '4 Hari',
    budgetLimit: 2500000,
    expenses: [
      {
        id: 'seed-exp-1',
        item: 'Sewa Motor Scoopy (2 Hari)',
        amount: 160000,
        category: 'Transport',
        paymentMethod: 'QRIS',
        createdAt: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
        note: 'Termasuk 2 helm & jas hujan',
      },
      {
        id: 'seed-exp-2',
        item: 'Nasi Ayam Betutu & Es Kelapa Sanur',
        amount: 95000,
        category: 'Makan & Minum',
        paymentMethod: 'Cash',
        createdAt: new Date(now - 1000 * 60 * 60 * 3).toISOString(),
      },
      {
        id: 'seed-exp-3',
        item: 'Tiket Fast Boat Nusa Penida (PP)',
        amount: 350000,
        category: 'Hiburan',
        paymentMethod: 'Kartu',
        createdAt: new Date(now - 1000 * 60 * 60 * 1.5).toISOString(),
      },
    ],
    splitBills: [
      {
        id: 'seed-split-1',
        friendName: 'Dimas',
        item: 'Tiket Masuk & Parkir Uluwatu',
        amountOwed: 55000,
        totalBill: 110000,
        isPaid: false,
        createdAt: new Date(now - 1000 * 60 * 60 * 2).toISOString(),
      },
      {
        id: 'seed-split-2',
        friendName: 'Salsa',
        item: 'Kopi & Croissant Canggu',
        amountOwed: 70000,
        totalBill: 140000,
        isPaid: false,
        createdAt: new Date(now - 1000 * 60 * 60 * 1).toISOString(),
      },
    ],
    aiFeedback:
      'Baru kepakai 24% dari budget Trip Bali nih! Masih aman banget buat eksplor kuliner lokal, asal jangan langsung kalap di beach club ya.',
    lastTranscript: null,
    createdAt: new Date(now - 1000 * 60 * 60 * 6).toISOString(),
  };
}

export function createNewWallet(input: {
  id?: string;
  name: string;
  budgetLimit: number;
  durationNote?: string;
}): Wallet {
  const durationNote = (input.durationNote ?? '').trim();
  const safeBudget = Math.max(10000, Math.round(input.budgetLimit));
  const id =
    input.id ||
    (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `wallet-${crypto.randomUUID()}`
      : `wallet-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);

  return {
    id,
    name: input.name.trim() || 'Dompet Baru',
    durationNote,
    budgetLimit: safeBudget,
    expenses: [],
    splitBills: [],
    aiFeedback: computeDailyBudgetGuidance(safeBudget, durationNote),
    lastTranscript: null,
    createdAt: new Date().toISOString(),
  };
}

export function createDemoAccountData(hasSeenOnboarding = false): UserAccountData {
  const baliWallet = createDemoBaliWallet();
  return {
    email: DEMO_ACCOUNT_EMAIL,
    displayName: 'Akun Demo',
    isDemo: true,
    wallets: [baliWallet],
    activeWalletId: baliWallet.id,
    hasSeenOnboarding,
  };
}

export function createFreshAccountData(email: string): UserAccountData {
  const normalized = email.trim().toLowerCase();
  const rawName = normalized.split('@')[0] || 'Traveler';
  const displayName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
  const starterWallet = createNewWallet({
    id: `wallet-starter-${Date.now()}`,
    name: 'Perjalanan Pertama',
    durationNote: '3 Hari',
    budgetLimit: 2000000,
  });

  return {
    email: normalized,
    displayName,
    isDemo: false,
    wallets: [starterWallet],
    activeWalletId: starterWallet.id,
    hasSeenOnboarding: false,
  };
}

export function createEmptyWalletContent(wallet: Wallet): Wallet {
  return {
    ...wallet,
    expenses: [],
    splitBills: [],
    aiFeedback:
      'Budget dompet ini masih 100% utuh! Tekan tombol mikrofon di bawah buat catat pengeluaran pertamamu tanpa ribet ngetik.',
    lastTranscript: null,
  };
}
