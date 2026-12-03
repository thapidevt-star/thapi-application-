import type { DealStatus, DealTerms, EscrowCase, EscrowDeal } from '@/types/domain/escrow';

const DAY = 86_400_000;

function dateOffset(days: number, now: number) {
  return new Date(now + days * DAY).toISOString();
}

export function initialDeals(now: number): EscrowDeal[] {
  const make = (
    id: string, terms: Omit<DealTerms, 'deadline'>, status: DealStatus, title: string,
    offset: number, additions: Partial<EscrowDeal> = {},
  ): EscrowDeal => ({
    ...terms,
    id,
    reference: 'ESC-' + id.slice(-4).toUpperCase(),
    status,
    createdAt: dateOffset(-4, now),
    deadline: dateOffset(offset, now),
    events: [
      { id: id + '-update', title, detail: 'The order timeline is visible to both parties.', at: dateOffset(-1, now) },
      { id: id + '-start', title: 'Order created', detail: 'The transaction terms were shared.', at: dateOffset(-4, now) },
    ],
    ...additions,
  });

  return [
    make('camera-1042', {
      title: 'Sony A6400 camera', description: 'Sony A6400 body with kit lens, battery and charger. Inspect the sensor and test video recording at handover.',
      kind: 'product', role: 'buyer', amount: 8_500_000, counterparty: 'Tunde Adeyemi',
    }, 'in_progress', 'Fulfilment started', 3),
    make('design-1043', {
      title: 'Brand identity package', description: 'Primary logo, colour system and a one-page brand guide delivered as editable files.',
      kind: 'service', role: 'buyer', amount: 4_000_000, counterparty: 'Nneka Obi',
    }, 'delivered', 'Delivery submitted', 1, { deliveryNote: 'Logo files and the brand guide are ready for review.' }),
    make('desk-1044', {
      title: 'Oak standing desk', description: 'One adjustable desk with a natural oak top. Confirm all controls work before accepting.',
      kind: 'product', role: 'buyer', amount: 2_500_000, counterparty: 'Ifeoma Okeke',
    }, 'invited', 'Invitation received', 5),
    make('studio-1045', {
      title: 'Studio portrait session', description: 'A one-hour session with six edited photos. Final files are due within five working days.',
      kind: 'service', role: 'seller', amount: 3_250_000, counterparty: 'Seyi Akinola',
    }, 'funded', 'Buyer funded the order', 4),
    make('laptop-1046', {
      title: 'Refurbished laptop', description: 'A working 14-inch laptop with charger and at least 80% battery health.',
      kind: 'product', role: 'buyer', amount: 1_500_000, counterparty: 'Chidi Nwosu',
    }, 'disputed', 'Dispute opened', 0, { caseId: 'case-1046' }),
    make('photos-1047', {
      title: 'Product photography', description: 'Twelve edited photos for the online catalogue.',
      kind: 'service', role: 'seller', amount: 2_800_000, counterparty: 'Bisi Martins',
    }, 'released', 'Funds released', -8),
  ];
}

export function initialCases(now: number): EscrowCase[] {
  return [{
    id: 'case-1046', reference: 'DSP-1046', dealId: 'laptop-1046',
    reason: 'Item differs from the agreed terms', stage: 'evidence',
    openedAt: dateOffset(-1, now), deadline: dateOffset(1, now),
    entries: [{
      id: 'case-1046-first', author: 'Amina Bello',
      message: 'The battery health shown at delivery was below the agreed 80%.',
      at: dateOffset(-1, now),
    }],
    attachments: [],
  }];
}
