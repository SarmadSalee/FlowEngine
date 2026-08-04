import {
  Handshake,
  Megaphone,
  Headset,
  Users,
  Wallet,
  Scale,
  Code2,
  Settings2,
  ShoppingBag,
  HeartPulse,
  GraduationCap,
  Boxes,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const categoryIcons: Record<string, LucideIcon> = {
  Sales: Handshake,
  Marketing: Megaphone,
  'Customer Support': Headset,
  HR: Users,
  Finance: Wallet,
  Legal: Scale,
  Development: Code2,
  Operations: Settings2,
  'E-commerce': ShoppingBag,
  Healthcare: HeartPulse,
  Education: GraduationCap,
};

export const categoryColors: Record<string, string> = {
  Sales: 'text-emerald-400 bg-emerald-500/10',
  Marketing: 'text-fuchsia-400 bg-fuchsia-500/10',
  'Customer Support': 'text-sky-400 bg-sky-500/10',
  HR: 'text-amber-400 bg-amber-500/10',
  Finance: 'text-lime-400 bg-lime-500/10',
  Legal: 'text-slate-300 bg-slate-500/10',
  Development: 'text-cyan-400 bg-cyan-500/10',
  Operations: 'text-orange-400 bg-orange-500/10',
  'E-commerce': 'text-violet-400 bg-violet-500/10',
  Healthcare: 'text-rose-400 bg-rose-500/10',
  Education: 'text-blue-400 bg-blue-500/10',
};

export function getCategoryIcon(category: string): LucideIcon {
  return categoryIcons[category] ?? Boxes;
}
