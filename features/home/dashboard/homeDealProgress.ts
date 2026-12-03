import type { EscrowDeal } from '@/types/domain/escrow';

export const inProgressMilestones = { completed: 2, total: 4 } as const;

export function getCurrentDealProgress(deals: readonly EscrowDeal[]) {
  const [deal] = deals.filter((entry) => entry.status === 'in_progress').sort((first, second) => {
    const firstUpdate = first.events[0]?.at ?? first.createdAt;
    const secondUpdate = second.events[0]?.at ?? second.createdAt;
    return secondUpdate.localeCompare(firstUpdate);
  });

  return deal;
}
