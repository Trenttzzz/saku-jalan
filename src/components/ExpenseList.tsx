import { Trash2, Wallet } from 'lucide-react';
import { CategoryBreakdownItem, Expense } from '../types';
import { formatIDR, formatTimeShort } from '../utils/finance';
import { CATEGORY_META } from './categoryMeta';
import { CategoryBreakdown } from './CategoryBreakdown';

interface ExpenseListProps {
  expenses: Expense[];
  breakdown: CategoryBreakdownItem[];
  onDeleteExpense: (id: string) => void;
}

export function ExpenseList({ expenses, breakdown, onDeleteExpense }: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-icon-well text-on-surface-variant">
          <Wallet className="w-5 h-5" />
        </div>
        <h3 className="mt-4 font-display text-[17px] leading-[22px] font-semibold tracking-[-0.015em] text-on-surface">
          Belum ada pengeluaran tercatat
        </h3>
        <p className="mt-1.5 text-[13px] leading-[18px] text-on-surface-variant max-w-xs mx-auto">
          Tekan tombol mikrofon di bawah lalu ucapkan pengeluaranmu, atau coba tombol Demo untuk langsung tes AI.
        </p>
      </div>
    );
  }

  return (
    <div>
      <CategoryBreakdown breakdown={breakdown} />

      <ul data-testid="expense-list" className="divide-y divide-tab-track">
        {expenses.map((expense) => {
          const meta = CATEGORY_META[expense.category];
          const Icon = meta.icon;
          const timeLabel = formatTimeShort(expense.createdAt);

          return (
            <li
              key={expense.id}
              className="group flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-background/60 transition-colors duration-100 ease-out"
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div
                  className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-icon-well ${meta.iconColor}`}
                >
                  <Icon className="w-[18px] h-[18px]" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[15px] leading-[20px] font-semibold tracking-[-0.01em] text-on-surface truncate">
                    {expense.item}
                  </p>

                  {/* Clean unboxed receipt metadata */}
                  <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] leading-[16px] text-on-surface-variant">
                    <span className={`font-medium ${meta.textColor}`}>{expense.category}</span>
                    {expense.paymentMethod !== 'Unknown' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{expense.paymentMethod}</span>
                      </>
                    )}
                    {expense.isSplitBill && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-primary">Porsi Sendiri</span>
                      </>
                    )}
                    {timeLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{timeLabel}</span>
                      </>
                    )}
                  </div>

                  {expense.note && (
                    <p className="mt-1 text-[12px] leading-[16px] text-on-surface-variant">
                      {expense.note}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <span className="font-mono text-[15px] leading-[20px] font-semibold tracking-[-0.02em] text-on-surface tabular-nums">
                  -{formatIDR(expense.amount)}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteExpense(expense.id)}
                  aria-label={`Hapus pengeluaran ${expense.item}`}
                  className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full text-on-surface-variant/70 hover:text-terracotta hover:bg-terracotta-tint active:scale-[0.97] transition-all duration-100 ease-out"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
