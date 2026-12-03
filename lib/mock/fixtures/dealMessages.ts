import type { DealMessage, EscrowDeal } from '@/types/domain/escrow';

const conversations: Record<string, readonly [DealMessage['sender'], string][]> = {
  'camera-1042': [
    ['buyer', 'Hi Tunde! Does the camera come with the kit lens and charger?'],
    ['seller', 'Yes, both are included. You can test everything at handover.'],
    ['buyer', 'Perfect. Please let me know when it’s ready for pickup.'],
  ],
  'desk-1044': [
    ['seller', 'Hi Amina! I’ve sent the Deal for the oak desk. Let me know if you’d like a closer look at the height controls.'],
  ],
  'laptop-1046': [
    ['buyer', 'Can you confirm the laptop battery is at least 80%?'],
    ['seller', 'Yes, that’s included in the terms. I’ll send the laptop with its charger.'],
  ],
  'studio-1045': [
    ['buyer', 'Could we start with a few headshots before the full-length portraits?'],
    ['seller', 'Of course. I’ll set aside time for both during the session.'],
  ],
};

export function seededDealMessages(deal: EscrowDeal): DealMessage[] {
  return (conversations[deal.id] ?? []).map(([sender, text], index) => ({
    id: `${deal.id}-message-${index}`,
    sender,
    text,
    at: new Date(Date.parse(deal.createdAt) + 10 * 3_600_000 + (index + 1) * 60_000).toISOString(),
  }));
}
