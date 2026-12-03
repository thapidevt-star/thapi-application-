import { format, isSameDay } from 'date-fns';

const LAGOS_OFFSET_MINUTES = 60;
const MS_PER_MINUTE = 60_000;

export function toLagos(input: string | number | Date): Date {
  const date = input instanceof Date ? input : new Date(input);
  return new Date(date.getTime() + (LAGOS_OFFSET_MINUTES + date.getTimezoneOffset()) * MS_PER_MINUTE);
}

export function lagosNow(): Date {
  return toLagos(new Date());
}

export function formatDateTime(input: string | number | Date): string {
  return `${format(toLagos(input), "d MMM yyyy, h:mm a")} WAT`;
}

export function formatTime(input: string | number | Date): string {
  return format(toLagos(input), 'h:mm a');
}

export function formatDayGroup(input: string | number | Date, compact = false): string {
  const day = toLagos(input);
  const today = lagosNow();
  const yesterday = new Date(today.getTime() - 24 * 60 * MS_PER_MINUTE);

  if (isSameDay(day, today)) return 'Today';
  if (isSameDay(day, yesterday)) return 'Yesterday';
  if (compact) return format(day, day.getFullYear() === today.getFullYear() ? 'd MMM' : 'd MMM yyyy');
  if (day.getFullYear() === today.getFullYear()) return format(day, 'EEEE d MMMM');
  return format(day, 'd MMMM yyyy');
}

export function lagosDayKey(input: string | number | Date): string {
  return format(toLagos(input), 'yyyy-MM-dd');
}

export function formatDate(input: string | number | Date): string {
  return format(toLagos(input), 'd MMM yyyy');
}

export function lagosGreeting(now: Date = lagosNow()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function secondsUntil(iso: string, from: number = Date.now()): number {
  const target = new Date(iso).getTime();
  if (Number.isNaN(target)) return 0;
  return Math.max(0, Math.floor((target - from) / 1000));
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  if (clamped < 60) return `${clamped}s`;
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function yearsAgo(n: number): Date {
  const date = new Date();
  date.setFullYear(date.getFullYear() - n);
  return date;
}

export function formatWait(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  if (clamped < 60) return `${clamped} second${clamped === 1 ? '' : 's'}`;
  const minutes = Math.round(clamped / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'}`;
  const hours = Math.round(minutes / 60);
  return `${hours} hour${hours === 1 ? '' : 's'}`;
}
