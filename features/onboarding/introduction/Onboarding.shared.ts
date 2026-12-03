import { escrowCopy } from '@/constants/escrowCopy';

export const SLIDES = [
  { eyebrow: escrowCopy.brandName, headline: 'Agree on the deal,\nsecure the payment', body: 'Fund your deal from your wallet. The payment stays on hold until the deal is settled.' },
  { eyebrow: 'Wallet', headline: 'One wallet,\nbuilt for naira', body: 'Get a virtual account, add money and withdraw to your bank.' },
  { eyebrow: 'Pay', headline: 'Pay everyday bills\nfrom one balance', body: 'Airtime, data, electricity and TV are together in Pay.' },
] as const;
