import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBudgetMetrics,
  computeCategoryBreakdown,
  computeDailyBudgetGuidance,
  computeSplitBillSummary,
  extractDaysFromDuration,
  formatIDR,
  formatNumericInputIDR,
  formatWalletDisplayName,
  generateWhatsAppBillText,
  normalizeParsedResponse,
  validateEmail,
} from './finance';
import { Expense, SplitBillEntry } from '../types';

test('formatIDR formats Indonesian Rupiah with dot separators', () => {
  assert.equal(formatIDR(0), 'Rp 0');
  assert.equal(formatIDR(28000), 'Rp 28.000');
  assert.equal(formatIDR(2500000), 'Rp 2.500.000');
  assert.equal(formatIDR(-75000), '-Rp 75.000');
});

test('formatNumericInputIDR and wallet display helpers work cleanly', () => {
  assert.equal(formatNumericInputIDR('2000000'), '2.000.000');
  assert.equal(formatNumericInputIDR('0050000'), '50.000');
  assert.equal(formatWalletDisplayName('Trip Bali', '4 Hari'), 'Trip Bali · 4 Hari');
  assert.equal(formatWalletDisplayName('Trip Bali · 4 Hari', '4 Hari'), 'Trip Bali · 4 Hari');
  assert.equal(formatWalletDisplayName('Uang Jajan Bulanan', ''), 'Uang Jajan Bulanan');
  assert.equal(extractDaysFromDuration('3 Hari'), 3);
  assert.equal(extractDaysFromDuration('7 days'), 7);
  assert.equal(extractDaysFromDuration('Bulanan'), null);
});

test('computeDailyBudgetGuidance computes per-day budget when days are provided', () => {
  const guidance = computeDailyBudgetGuidance(2000000, '3 Hari');
  assert.match(guidance, /Rp 666\.667 per hari/);
  const generic = computeDailyBudgetGuidance(1500000, 'Bulanan');
  assert.match(generic, /Rp 1\.500\.000/);
});

test('validateEmail validates standard email addresses', () => {
  assert.equal(validateEmail('budi@example.com'), true);
  assert.equal(validateEmail('not-an-email'), false);
  assert.equal(validateEmail(''), false);
});

test('computeBudgetMetrics calculates safe, warning, danger, and over-budget states', () => {
  const mkExpense = (amount: number): Expense => ({
    id: `e-${amount}`,
    item: 'Test',
    amount,
    category: 'Makan & Minum',
    paymentMethod: 'QRIS',
    createdAt: new Date().toISOString(),
  });

  const safe = computeBudgetMetrics([mkExpense(500000)], 2500000);
  assert.equal(safe.totalSpent, 500000);
  assert.equal(safe.remainingBudget, 2000000);
  assert.equal(safe.percentUsed, 20);
  assert.equal(safe.status, 'safe');

  const warning = computeBudgetMetrics([mkExpense(1625000)], 2500000);
  assert.equal(warning.percentUsed, 65);
  assert.equal(warning.status, 'warning');

  const danger = computeBudgetMetrics([mkExpense(2300000)], 2500000);
  assert.equal(danger.percentUsed, 92);
  assert.equal(danger.status, 'danger');
  assert.equal(danger.statusLabel, 'Hampir Habis');

  const over = computeBudgetMetrics([mkExpense(2700000)], 2500000);
  assert.equal(over.remainingBudget, -200000);
  assert.equal(over.clampedPercent, 100);
  assert.equal(over.status, 'danger');
  assert.equal(over.statusLabel, 'Over Budget');
});

test('computeCategoryBreakdown aggregates and sorts categories descending', () => {
  const expenses: Expense[] = [
    {
      id: '1',
      item: 'Kopi',
      amount: 28000,
      category: 'Makan & Minum',
      paymentMethod: 'QRIS',
      createdAt: '2026-12-11T10:00:00Z',
    },
    {
      id: '2',
      item: 'Bensin',
      amount: 50000,
      category: 'Transport',
      paymentMethod: 'QRIS',
      createdAt: '2026-12-11T10:05:00Z',
    },
    {
      id: '3',
      item: 'Makan Siang',
      amount: 72000,
      category: 'Makan & Minum',
      paymentMethod: 'Cash',
      createdAt: '2026-12-11T12:00:00Z',
    },
  ];

  const breakdown = computeCategoryBreakdown(expenses);
  assert.equal(breakdown.length, 2);
  assert.equal(breakdown[0].category, 'Makan & Minum');
  assert.equal(breakdown[0].total, 100000);
  assert.equal(breakdown[0].count, 2);
  assert.equal(breakdown[0].percentage, 67);
  assert.equal(breakdown[1].category, 'Transport');
  assert.equal(breakdown[1].total, 50000);
  assert.equal(breakdown[1].percentage, 33);
});

test('computeSplitBillSummary and generateWhatsAppBillText exclude paid bills and group by friend', () => {
  const bills: SplitBillEntry[] = [
    {
      id: 's1',
      friendName: 'Budi',
      item: 'Makan Siang',
      amountOwed: 60000,
      totalBill: 240000,
      isPaid: false,
      createdAt: '2026-12-11T12:00:00Z',
    },
    {
      id: 's2',
      friendName: 'Ani',
      item: 'Makan Siang',
      amountOwed: 60000,
      totalBill: 240000,
      isPaid: true,
      createdAt: '2026-12-11T12:00:00Z',
    },
    {
      id: 's3',
      friendName: 'Budi',
      item: 'Es Kelapa',
      amountOwed: 25000,
      totalBill: 50000,
      isPaid: false,
      createdAt: '2026-12-11T14:00:00Z',
    },
  ];

  const summary = computeSplitBillSummary(bills);
  assert.equal(summary.unpaidTotal, 85000);
  assert.equal(summary.unpaidCount, 2);
  assert.equal(summary.paidTotal, 60000);
  assert.equal(summary.paidCount, 1);

  const wa = generateWhatsAppBillText('Trip Bali · 4 Hari', bills);
  assert.match(wa, /Trip Bali · 4 Hari/);
  assert.match(wa, /\*Budi\*: Rp 85\.000/);
  assert.doesNotMatch(wa, /Ani/);
  assert.match(wa, /Total belum lunas: \*Rp 85\.000\*/);
});

test('normalizeParsedResponse sanitizes invalid categories, negative amounts, and missing fields', () => {
  const normalized = normalizeParsedResponse({
    transcript: 'Tadi beli kopi 28 ribu',
    expenses: [
      {
        item: 'Kopi',
        amount: 28000,
        category: 'Makan & Minum',
        paymentMethod: 'QRIS',
        isSplitBill: false,
        totalBillAmount: 28000,
        note: 'Diralat dari 25rb',
      },
      {
        item: 'Unknown Cat',
        amount: 15000,
        category: 'InvalidCategory',
        paymentMethod: 'Crypto',
      },
      {
        item: 'Zero Item',
        amount: 0,
        category: 'Lainnya',
      },
    ],
    splitBills: [
      { friendName: 'Raka', item: 'Makan Siang', amountOwed: 60000, totalBill: 240000 },
      { friendName: '', item: 'Bad', amountOwed: 10000, totalBill: 10000 },
    ],
    budgetFeedback: 'Aman banget nih!',
  });

  assert.equal(normalized.expenses.length, 2);
  assert.equal(normalized.expenses[0].amount, 28000);
  assert.equal(normalized.expenses[1].category, 'Lainnya');
  assert.equal(normalized.expenses[1].paymentMethod, 'Unknown');
  assert.equal(normalized.splitBills.length, 1);
  assert.equal(normalized.splitBills[0].friendName, 'Raka');
  assert.equal(normalized.budgetFeedback, 'Aman banget nih!');
});
