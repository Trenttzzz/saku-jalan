import {
  BudgetMetrics,
  CategoryBreakdownItem,
  EXPENSE_CATEGORIES,
  Expense,
  ExpenseCategory,
  PAYMENT_METHODS,
  ParseExpenseResponse,
  ParsedExpenseDraft,
  ParsedSplitBillDraft,
  PaymentMethod,
  SplitBillEntry,
} from '../types';

export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const isNegative = safe < 0;
  const abs = Math.abs(safe);
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${isNegative ? '-' : ''}Rp ${formatted}`;
}

export function formatNumericInputIDR(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return '';
  return digits.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatWalletDisplayName(name: string, durationNote?: string): string {
  const cleanName = name.trim();
  const cleanDuration = (durationNote ?? '').trim();
  if (!cleanDuration) {
    return cleanName || 'Dompet Liburan';
  }
  if (cleanName.toLowerCase().includes(cleanDuration.toLowerCase())) {
    return cleanName;
  }
  return `${cleanName} · ${cleanDuration}`;
}

export function extractDaysFromDuration(durationNote?: string): number | null {
  if (!durationNote) return null;
  const match = durationNote.match(/(\d+)\s*(hari|day|days|hr)/i);
  if (!match) return null;
  const days = Number(match[1]);
  return Number.isFinite(days) && days > 0 ? days : null;
}

export function computeDailyBudgetGuidance(budgetLimit: number, durationNote?: string): string {
  const safeBudget = Math.max(0, Math.round(Number.isFinite(budgetLimit) ? budgetLimit : 0));
  if (safeBudget < 10000) {
    return 'Masukkan target budget minimal Rp 10.000 agar AI bisa memantau ritme pengeluaranmu.';
  }

  const days = extractDaysFromDuration(durationNote);
  if (days && days > 0) {
    const perDay = Math.round(safeBudget / days);
    if (perDay >= 500000) {
      return `Rata-rata aman ${formatIDR(perDay)} per hari. Cukup leluasa untuk makan, transport lokal, dan aktivitas seru.`;
    }
    if (perDay >= 200000) {
      return `Rata-rata aman ${formatIDR(perDay)} per hari. Pas untuk kuliner lokal dan keliling santai sesuai rencana.`;
    }
    return `Rata-rata aman ${formatIDR(perDay)} per hari. Cocok buat mode hemat—AI bakal bantu ingetin kalau mulai ngebut.`;
  }

  return `Target budget ${formatIDR(safeBudget)} siap dipantau AI secara real-time setiap kali kamu mencatat pengeluaran.`;
}

export function validateEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function formatTimeShort(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function computeBudgetMetrics(
  expenses: Expense[],
  budgetLimit: number,
): BudgetMetrics {
  const safeBudget = Math.max(0, Math.round(Number.isFinite(budgetLimit) ? budgetLimit : 0));
  const totalSpent = expenses.reduce(
    (sum, item) => sum + (Number.isFinite(item.amount) ? Math.max(0, Math.round(item.amount)) : 0),
    0,
  );
  const remainingBudget = safeBudget - totalSpent;
  const rawPercent = safeBudget > 0 ? (totalSpent / safeBudget) * 100 : totalSpent > 0 ? 100 : 0;
  const percentUsed = Math.round(rawPercent);
  const clampedPercent = Math.min(100, Math.max(0, rawPercent));

  let status: BudgetMetrics['status'] = 'safe';
  let statusLabel = 'Aman Terkendali';

  if (rawPercent >= 85) {
    status = 'danger';
    statusLabel = rawPercent > 100 ? 'Over Budget' : 'Hampir Habis';
  } else if (rawPercent >= 60) {
    status = 'warning';
    statusLabel = 'Mulai Waspada';
  }

  return {
    totalSpent,
    remainingBudget,
    percentUsed,
    clampedPercent,
    status,
    statusLabel,
  };
}

export function computeCategoryBreakdown(expenses: Expense[]): CategoryBreakdownItem[] {
  const totalSpent = expenses.reduce((sum, e) => sum + Math.max(0, e.amount), 0);
  if (totalSpent <= 0) {
    return [];
  }

  const map = new Map<ExpenseCategory, { total: number; count: number }>();
  for (const exp of expenses) {
    const prev = map.get(exp.category) ?? { total: 0, count: 0 };
    map.set(exp.category, {
      total: prev.total + Math.max(0, exp.amount),
      count: prev.count + 1,
    });
  }

  return Array.from(map.entries())
    .map(([category, data]) => ({
      category,
      total: data.total,
      count: data.count,
      percentage: Math.round((data.total / totalSpent) * 100),
    }))
    .sort((a, b) => b.total - a.total);
}

export function computeSplitBillSummary(splitBills: SplitBillEntry[]): {
  unpaidTotal: number;
  paidTotal: number;
  unpaidCount: number;
  paidCount: number;
} {
  let unpaidTotal = 0;
  let paidTotal = 0;
  let unpaidCount = 0;
  let paidCount = 0;

  for (const entry of splitBills) {
    const amount = Math.max(0, Math.round(entry.amountOwed));
    if (entry.isPaid) {
      paidTotal += amount;
      paidCount += 1;
    } else {
      unpaidTotal += amount;
      unpaidCount += 1;
    }
  }

  return { unpaidTotal, paidTotal, unpaidCount, paidCount };
}

export function generateWhatsAppBillText(
  tripName: string,
  splitBills: SplitBillEntry[],
): string {
  const unpaid = splitBills.filter((entry) => !entry.isPaid);
  if (unpaid.length === 0) {
    return `Halo gengs! Semua patungan untuk ${tripName} udah beres lunas ya. Makasih banyak!`;
  }

  const byFriend = new Map<string, { items: Array<{ item: string; amount: number }>; total: number }>();
  for (const entry of unpaid) {
    const name = entry.friendName.trim() || 'Teman';
    const current = byFriend.get(name) ?? { items: [], total: 0 };
    current.items.push({ item: entry.item, amount: entry.amountOwed });
    current.total += entry.amountOwed;
    byFriend.set(name, current);
  }

  const lines: string[] = [
    `Halo gengs! Izin rekap patungan *${tripName}* ya biar gampang ngeceknya:`,
    '',
  ];

  let grandTotal = 0;
  for (const [friend, info] of byFriend.entries()) {
    grandTotal += info.total;
    if (info.items.length === 1) {
      lines.push(`• *${friend}*: ${formatIDR(info.total)} (${info.items[0].item})`);
    } else {
      const detail = info.items.map((i) => `${i.item} ${formatIDR(i.amount)}`).join(', ');
      lines.push(`• *${friend}*: ${formatIDR(info.total)} (${detail})`);
    }
  }

  lines.push('');
  lines.push(`Total belum lunas: *${formatIDR(grandTotal)}*`);
  lines.push('Kalau udah transfer kabari ya, santai aja kok. Makasih banyak!');

  return lines.join('\n');
}

function coerceCategory(value: unknown): ExpenseCategory {
  if (typeof value === 'string' && (EXPENSE_CATEGORIES as readonly string[]).includes(value)) {
    return value as ExpenseCategory;
  }
  return 'Lainnya';
}

function coercePaymentMethod(value: unknown): PaymentMethod {
  if (typeof value === 'string' && (PAYMENT_METHODS as readonly string[]).includes(value)) {
    return value as PaymentMethod;
  }
  return 'Unknown';
}

export function normalizeParsedResponse(raw: unknown): ParseExpenseResponse {
  const obj = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};

  const transcript = typeof obj.transcript === 'string' ? obj.transcript.trim() : '';

  const rawExpenses = Array.isArray(obj.expenses) ? obj.expenses : [];
  const expenses: ParsedExpenseDraft[] = rawExpenses
    .map((entry) => {
      const e = typeof entry === 'object' && entry !== null ? (entry as Record<string, unknown>) : {};
      const amount = Math.round(Number(e.amount) || 0);
      const item = typeof e.item === 'string' ? e.item.trim() : '';
      return {
        item,
        amount,
        category: coerceCategory(e.category),
        paymentMethod: coercePaymentMethod(e.paymentMethod),
        isSplitBill: Boolean(e.isSplitBill),
        totalBillAmount: Math.max(0, Math.round(Number(e.totalBillAmount) || 0)),
        note: typeof e.note === 'string' ? e.note.trim() : '',
      };
    })
    .filter((e) => e.item.length > 0 && e.amount > 0);

  const rawSplits = Array.isArray(obj.splitBills) ? obj.splitBills : [];
  const splitBills: ParsedSplitBillDraft[] = rawSplits
    .map((entry) => {
      const s = typeof entry === 'object' && entry !== null ? (entry as Record<string, unknown>) : {};
      const friendName = typeof s.friendName === 'string' ? s.friendName.trim() : '';
      const item = typeof s.item === 'string' ? s.item.trim() : '';
      const amountOwed = Math.round(Number(s.amountOwed) || 0);
      const totalBill = Math.max(amountOwed, Math.round(Number(s.totalBill) || amountOwed));
      return {
        friendName,
        item: item || 'Patungan',
        amountOwed,
        totalBill,
      };
    })
    .filter((s) => s.friendName.length > 0 && s.amountOwed > 0);

  const budgetFeedback =
    typeof obj.budgetFeedback === 'string' && obj.budgetFeedback.trim().length > 0
      ? obj.budgetFeedback.trim()
      : 'Pengeluaran sudah dicatat rapi! Tetap pantau sisa budget liburanmu ya.';

  return {
    transcript,
    expenses,
    splitBills,
    budgetFeedback,
  };
}
