

export type VirtualAccountStatus = 'PENDING' | 'ACTIVE' | 'CLOSED';

export interface VirtualAccount {
  accountNumber: string | null;
  bankName: string | null;
  accountName: string;
  status: VirtualAccountStatus;
}

