import { CategoryBreakdownItem } from '../types';
import { formatIDR } from '../utils/finance';
import { CATEGORY_META } from './categoryMeta';

interface CategoryBreakdownProps {
  breakdown: CategoryBreakdownItem[];
}

export function CategoryBreakdown({ breakdown }: CategoryBreakdownProps) {
  if (breakdown.length === 0) {
    return null;
  }

  return (
    <div className="px-5 py-4 border-b border-tab-track">
      <div className="flex items-center justify-between mb-2.5">
        <h3 className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase">
          Sebaran Kategori
        </h3>
        <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
          {breakdown.length} kategori
        </span>
      </div>

      {/* Crisp flat segmented bar */}
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-track gap-0.5">
        {breakdown.map((item) => {
          const style = CATEGORY_META[item.category];
          return (
            <div
              key={item.category}
              title={`${item.category}: ${formatIDR(item.total)} (${item.percentage}%)`}
              className={`h-full first:rounded-l-full last:rounded-r-full transition-all duration-200 ease-out ${style.barColor}`}
              style={{ width: `${Math.max(item.percentage, 3)}%` }}
            />
          );
        })}
      </div>

      {/* Receipt-style aligned legend */}
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
        {breakdown.map((item) => {
          const style = CATEGORY_META[item.category];
          return (
            <div
              key={item.category}
              className="flex items-center justify-between gap-2 text-[13px] leading-[18px]"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full shrink-0 ${style.barColor}`}
                />
                <span className="font-medium text-on-surface truncate">{item.category}</span>
                <span className="font-mono text-[12px] text-on-surface-variant tabular-nums shrink-0">
                  {item.percentage}%
                </span>
              </div>
              <span className="font-mono text-[12px] font-medium text-on-surface tabular-nums shrink-0">
                {formatIDR(item.total)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
