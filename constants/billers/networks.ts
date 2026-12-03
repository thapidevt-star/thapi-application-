import type { Biller, NetworkBrand } from './models';

const NETWORKS: Record<string, NetworkBrand> = {
  mtn: { name: 'MTN', short: 'MTN', logo: require('@/assets/images/mtn.png'), aliases: [] },
  glo: {
    name: 'Glo',
    short: 'Glo',
    logo: require('@/assets/images/glo.jpg'),
    aliases: ['globacom'],
  },
  airtel: {
    name: 'Airtel',
    short: 'Airtel',
    logo: require('@/assets/images/airtel.png'),
    aliases: [],
  },
  etisalat: {
    name: '9mobile',
    short: '9mobile',
    logo: require('@/assets/images/9mobile.png'),
    aliases: ['9mobile', '9mob'],
  },
};

const NETWORK_CODES = Object.keys(NETWORKS);

export const AIRTIME: Biller[] = NETWORK_CODES.map((code) => ({
  code,
  kind: 'AIRTIME',
  requiresBeneficiaryValidation: false,
  ...NETWORKS[code],
}));

export const DATA: Biller[] = [
  ...NETWORK_CODES.map((code) => ({
    code: `${code}-data`,
    kind: 'DATA' as const,
    requiresBeneficiaryValidation: false,
    ...NETWORKS[code],
  })),
  {
    code: 'smile-direct',
    name: 'Smile',
    short: 'Smile',
    kind: 'DATA',
    logo: require('@/assets/images/smile.jpeg'),
    aliases: [],
    requiresBeneficiaryValidation: false,
  },
  {
    code: 'spectranet',
    name: 'Spectranet',
    short: 'Spectranet',
    kind: 'DATA',
    logo: require('@/assets/images/spectranet.jpeg'),
    aliases: [],
    requiresBeneficiaryValidation: false,
  },
];
