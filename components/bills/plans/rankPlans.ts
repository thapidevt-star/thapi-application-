import { HOT, BROADBAND, OTHER } from './formatPlan';
import type { Plan } from './formatPlan';

const HOT_SIZE = 6;

const HOT_PER_CATEGORY = 2;

export function shortlist(plans: Plan[]): Plan[] {
  const ranked = plans.slice().sort((a, b) => {
    const value = valueOf(b) - valueOf(a);
    return value !== 0 ? value : byPrice(a, b);
  });

  const taken = new Map<string, number>();
  const picked: Plan[] = [];
  for (const plan of ranked) {
    if (picked.length >= HOT_SIZE) break;
    const count = taken.get(plan.category) ?? 0;
    if (count >= HOT_PER_CATEGORY) continue;
    taken.set(plan.category, count + 1);
    picked.push(plan);
  }
  return picked.sort(byPrice);
}

function valueOf(plan: Plan): number {
  if (plan.megabytes === null || plan.variation.price <= 0) return 0;
  return plan.megabytes / (plan.variation.price / 100);
}

export function byPrice(a: Plan, b: Plan): number {
  return a.variation.price - b.variation.price;
}

export function categoryRank(category: string, plans: Plan[]): number {
  if (category === HOT) return -1;
  if (category === OTHER) return 1e9;
  if (category === BROADBAND) return 1e8;
  return plans[0]?.days ?? 1e7;
}
