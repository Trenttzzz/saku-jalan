export const EXPENSE_CATEGORIES = [
  'Makan & Minum',
  'Transport',
  'Penginapan',
  'Oleh-oleh',
  'Hiburan',
  'Lainnya',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const PAYMENT_METHODS = ['QRIS', 'Cash', 'Kartu', 'Unknown'] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface Expense {
  id: string;
  item: string;
  amount: number;
  category: ExpenseCategory;
  paymentMethod: PaymentMethod;
  createdAt: string;
  isSplitBill?: boolean;
  totalBillAmount?: number;
  note?: string;
}

export interface SplitBillEntry {
  id: string;
  friendName: string;
  item: string;
  amountOwed: number;
  totalBill: number;
  isPaid: boolean;
  createdAt: string;
  linkedExpenseId?: string;
}

export interface Wallet {
  id: string;
  name: string;
  durationNote: string;
  budgetLimit: number;
  expenses: Expense[];
  splitBills: SplitBillEntry[];
  aiFeedback: string;
  lastTranscript: string | null;
  createdAt: string;
}

export interface UserAccountData {
  email: string;
  displayName: string;
  isDemo: boolean;
  wallets: Wallet[];
  activeWalletId: string;
  hasSeenOnboarding: boolean;
}

export interface AuthSession {
  email: string;
  isDemo: boolean;
}

export interface ParsedExpenseDraft {
  item: string;
  amount: number;
  category: ExpenseCategory;
  paymentMethod: PaymentMethod;
  isSplitBill: boolean;
  totalBillAmount: number;
  note: string;
}

export interface ParsedSplitBillDraft {
  friendName: string;
  item: string;
  amountOwed: number;
  totalBill: number;
}

export interface ParseExpenseResponse {
  transcript: string;
  expenses: ParsedExpenseDraft[];
  splitBills: ParsedSplitBillDraft[];
  budgetFeedback: string;
}

export interface BudgetMetrics {
  totalSpent: number;
  remainingBudget: number;
  percentUsed: number;
  clampedPercent: number;
  status: 'safe' | 'warning' | 'danger';
  statusLabel: string;
}

export interface CategoryBreakdownItem {
  category: ExpenseCategory;
  total: number;
  percentage: number;
  count: number;
}
