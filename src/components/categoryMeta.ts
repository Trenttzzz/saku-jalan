import {
  BedDouble,
  Car,
  Gift,
  LucideIcon,
  Receipt,
  Ticket,
  Utensils,
} from 'lucide-react';
import { ExpenseCategory } from '../types';

export interface CategoryStyle {
  icon: LucideIcon;
  iconColor: string;
  barColor: string;
  textColor: string;
}

export const CATEGORY_META: Record<ExpenseCategory, CategoryStyle> = {
  'Makan & Minum': {
    icon: Utensils,
    iconColor: 'text-terracotta',
    barColor: 'bg-[#C85A32]',
    textColor: 'text-terracotta',
  },
  Transport: {
    icon: Car,
    iconColor: 'text-primary',
    barColor: 'bg-[#1B4332]',
    textColor: 'text-primary',
  },
  Penginapan: {
    icon: BedDouble,
    iconColor: 'text-[#4A665A]',
    barColor: 'bg-[#4A665A]',
    textColor: 'text-[#4A665A]',
  },
  'Oleh-oleh': {
    icon: Gift,
    iconColor: 'text-[#9F4E46]',
    barColor: 'bg-[#9F4E46]',
    textColor: 'text-[#9F4E46]',
  },
  Hiburan: {
    icon: Ticket,
    iconColor: 'text-[#A07224]',
    barColor: 'bg-[#B57F2A]',
    textColor: 'text-[#966A20]',
  },
  Lainnya: {
    icon: Receipt,
    iconColor: 'text-on-surface-variant',
    barColor: 'bg-[#8C867D]',
    textColor: 'text-on-surface-variant',
  },
};
