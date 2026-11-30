import type { ActivityItem } from '@/features/activities/types';

export const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

/** Clave de un día en hora local: "2026-11-30". */
export function dayKey(date: Date) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

export function monthTitle(date: Date) {
  const text = date.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Días a mostrar en la cuadrícula del mes, en semanas que empiezan el lunes.
 * Los huecos antes del día 1 y después del último día son null.
 */
export function monthGrid(month: Date): (Date | null)[][] {
  const first = startOfMonth(month);
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const offset = (first.getDay() + 6) % 7; // lunes = 0

  const cells: (Date | null)[] = Array(offset).fill(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(first.getFullYear(), first.getMonth(), day));
  }
  while (cells.length % 7) cells.push(null);

  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** Agrupa las actividades con fecha de entrega por día. */
export function groupByDay(activities: ActivityItem[]) {
  const byDay = new Map<string, ActivityItem[]>();
  for (const activity of activities) {
    if (!activity.duedate) continue;
    const key = dayKey(new Date(activity.duedate * 1000));
    byDay.set(key, [...(byDay.get(key) ?? []), activity]);
  }
  return byDay;
}
