import type { BillService, BillVariation, ServiceKind } from '@/types/domain';

const NETWORKS = [
  { code: 'mtn', name: 'MTN' },
  { code: 'airtel', name: 'Airtel' },
  { code: 'glo', name: 'Glo' },
  { code: '9mobile', name: '9mobile' },
];

const ELECTRICITY = [
  { code: 'ikeja-electric', name: 'Ikeja Electric' },
  { code: 'eko-electric', name: 'Eko Electric' },
  { code: 'abuja-electric', name: 'Abuja Electric' },
];

const CABLE = [
  { code: 'dstv', name: 'DStv' },
  { code: 'gotv', name: 'GOtv' },
  { code: 'startimes', name: 'StarTimes' },
];

function makeServices(kind: ServiceKind, providers: typeof NETWORKS): BillService[] {
  return providers.map(({ code, name }) => ({
    id: [kind.toLowerCase(), code].join('-'),
    name,
    code,
    kind,
    requiresBeneficiaryValidation: kind === 'ELECTRICITY' || kind === 'CABLE',
    maintenanceMessage: null,
  }));
}

export const BILL_SERVICES = [
  ...makeServices('AIRTIME', NETWORKS),
  ...makeServices('DATA', NETWORKS),
  ...makeServices('ELECTRICITY', ELECTRICITY),
  ...makeServices('CABLE', CABLE),
];

const DATA_PLANS = [
  { name: '1 GB Daily', price: 40_000, validity: '1 day' },
  { name: '2 GB Weekly', price: 100_000, validity: '7 days' },
  { name: '5 GB Monthly', price: 250_000, validity: '30 days' },
  { name: '12 GB Monthly', price: 500_000, validity: '30 days' },
];

const TV_PLANS: Record<string, typeof DATA_PLANS> = {
  dstv: [
    { name: 'DStv Padi', price: 440_000, validity: '30 days' },
    { name: 'DStv Compact', price: 1_900_000, validity: '30 days' },
  ],
  gotv: [
    { name: 'GOtv Smallie', price: 190_000, validity: '30 days' },
    { name: 'GOtv Jolli', price: 580_000, validity: '30 days' },
  ],
  startimes: [
    { name: 'StarTimes Basic', price: 280_000, validity: '30 days' },
    { name: 'StarTimes Classic', price: 450_000, validity: '30 days' },
  ],
};

export function getBillVariations(serviceId: string): BillVariation[] {
  const service = BILL_SERVICES.find((item) => item.id === serviceId);
  if (!service) return [];
  const plans = service.kind === 'DATA' ? DATA_PLANS : TV_PLANS[service.code ?? ''] ?? [];
  return plans.map((plan, index) => ({
    ...plan,
    id: [serviceId, index + 1].join('-'),
    currency: 'NGN',
  }));
}
