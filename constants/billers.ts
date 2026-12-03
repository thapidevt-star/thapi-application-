import type { ServiceKind } from '@/types/domain';
import type { Biller } from './billers/models';
import { AIRTIME, DATA } from './billers/networks';
import { ELECTRICITY, CABLE } from './billers/powerAndCable';

export const BILLERS: Record<ServiceKind, Biller[]> = {
  AIRTIME,
  DATA,
  ELECTRICITY,
  CABLE,
};

const ALL: Biller[] = [
  ...AIRTIME,
  ...DATA,
  ...ELECTRICITY,
  ...CABLE,
];

const BY_CODE = new Map<string, Biller>(ALL.map((biller) => [biller.code, biller]));

export function billersFor(kind: ServiceKind): Biller[] {
  return BILLERS[kind];
}

export function billerByCode(code: string | null | undefined): Biller | undefined {
  return code ? BY_CODE.get(code) : undefined;
}

const FRAGMENTS: Record<ServiceKind, { fragment: string; biller: Biller }[]> = {
  AIRTIME: fragmentsFor(AIRTIME),
  DATA: fragmentsFor(DATA),
  ELECTRICITY: fragmentsFor(ELECTRICITY),
  CABLE: fragmentsFor(CABLE),
};

function fragmentsFor(billers: Biller[]): { fragment: string; biller: Biller }[] {
  return billers
    .flatMap((biller) =>
      [
        biller.code,
        biller.code.replace(/-(data|electric|direct)$/, ''),
        biller.name,
        ...biller.aliases,
      ].map((fragment) => ({ fragment: normalise(fragment), biller }))
    )
    .filter((entry) => entry.fragment.length > 1)
    .sort((a, b) => b.fragment.length - a.fragment.length);
}

export function matchBiller(
  kind: ServiceKind,
  ...candidates: (string | undefined | null)[]
): Biller | undefined {
  for (const candidate of candidates) {
    if (!candidate) continue;
    const haystack = normalise(candidate);
    if (!haystack) continue;
    const match = FRAGMENTS[kind].find((entry) => haystack.includes(entry.fragment));
    if (match) return match.biller;
  }
  return undefined;
}

export function billerRank(kind: ServiceKind, biller: Biller | undefined): number {
  if (!biller) return Number.MAX_SAFE_INTEGER;
  const index = BILLERS[kind].indexOf(biller);
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
}

export function networkCodeFor(
  network: 'MTN' | 'GLO' | 'AIRTEL' | '9MOBILE' | null | undefined,
  kind: 'AIRTIME' | 'DATA'
): string | null {
  if (!network) return null;
  const base = network === '9MOBILE' ? 'etisalat' : network.toLowerCase();
  return kind === 'DATA' ? `${base}-data` : base;
}

const MATCHERS = ALL.flatMap((biller) =>
  [biller.code, biller.name, ...biller.aliases].map((fragment) => ({
    fragment: normalise(fragment),
    logo: biller.logo,
  }))
)
  .filter((entry) => entry.fragment.length > 0)
  .sort((a, b) => b.fragment.length - a.fragment.length);

function normalise(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function billerLogoFor(
  ...candidates: (string | undefined | null)[]
): number | undefined {
  for (const candidate of candidates) {
    if (!candidate) continue;
    const haystack = normalise(candidate);
    if (!haystack) continue;
    const match = MATCHERS.find((matcher) => haystack.includes(matcher.fragment));
    if (match) return match.logo;
  }
  return undefined;
}

export type { Biller } from './billers/models';
