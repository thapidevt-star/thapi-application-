import type { ServiceKind } from '@/types/domain';

export interface Biller {
  code: string;
  name: string;
  short: string;
  kind: ServiceKind;
  logo: number;
  aliases: string[];
  requiresBeneficiaryValidation: boolean;
}

export interface NetworkBrand {
  name: string;
  short: string;
  logo: number;
  aliases: string[];
}
