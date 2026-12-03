import type { Biller } from './models';

export const ELECTRICITY: Biller[] = [
  {
    code: 'ikeja-electric',
    name: 'Ikeja Electric',
    short: 'Ikeja',
    logo: require('@/assets/images/ikeja.png'),
    aliases: ['ikedc'],
  },
  {
    code: 'eko-electric',
    name: 'Eko Electric',
    short: 'Eko',
    logo: require('@/assets/images/ekedc.png'),
    aliases: ['ekedc'],
  },
  {
    code: 'abuja-electric',
    name: 'Abuja Electric',
    short: 'Abuja',
    logo: require('@/assets/images/aedc.png'),
    aliases: ['aedc'],
  },
  {
    code: 'ibadan-electric',
    name: 'Ibadan Electric',
    short: 'Ibadan',
    logo: require('@/assets/images/ibedc.jpeg'),
    aliases: ['ibedc'],
  },
  {
    code: 'portharcourt-electric',
    name: 'Port Harcourt Electric',
    short: 'Port Harcourt',
    logo: require('@/assets/images/phed.png'),
    aliases: ['phed', 'portharcourt'],
  },
  {
    code: 'kano-electric',
    name: 'Kano Electric',
    short: 'Kano',
    logo: require('@/assets/images/kedco.png'),
    aliases: ['kedco'],
  },
  {
    code: 'kaduna-electric',
    name: 'Kaduna Electric',
    short: 'Kaduna',
    logo: require('@/assets/images/kaedco.jpeg'),
    aliases: ['kaedco'],
  },
  {
    code: 'enugu-electric',
    name: 'Enugu Electric',
    short: 'Enugu',
    logo: require('@/assets/images/eedc.png'),
    aliases: ['eedc'],
  },
  {
    code: 'benin-electric',
    name: 'Benin Electric',
    short: 'Benin',
    logo: require('@/assets/images/bedc.png'),
    aliases: ['bedc'],
  },
  {
    code: 'jos-electric',
    name: 'Jos Electric',
    short: 'Jos',
    logo: require('@/assets/images/jed.jpeg'),
    aliases: ['jed'],
  },
  {
    code: 'yola-electric',
    name: 'Yola Electric',
    short: 'Yola',
    logo: require('@/assets/images/yola.jpeg'),
    aliases: ['yedc'],
  },
  {
    code: 'aba-electric',
    name: 'Aba Power',
    short: 'Aba',
    logo: require('@/assets/images/aba.png'),
    aliases: ['apl'],
  },
].map((entry) => ({
  ...entry,
  kind: 'ELECTRICITY' as const,
  requiresBeneficiaryValidation: true,
}));

export const CABLE: Biller[] = [
  { code: 'dstv', name: 'DStv', short: 'DStv', logo: require('@/assets/images/dstv.png') },
  { code: 'gotv', name: 'GOtv', short: 'GOtv', logo: require('@/assets/images/gotv.png') },
  {
    code: 'startimes',
    name: 'StarTimes',
    short: 'StarTimes',
    logo: require('@/assets/images/startimes.jpg'),
  },
  {
    code: 'showmax',
    name: 'Showmax',
    short: 'Showmax',
    logo: require('@/assets/images/showmax.png'),
  },
].map((entry) => ({
  ...entry,
  kind: 'CABLE' as const,
  aliases: [],
  requiresBeneficiaryValidation: true,
}));
