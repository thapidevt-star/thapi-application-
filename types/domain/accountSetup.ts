export type AddressReview = 'submitted' | 'approved';

export interface VerificationProgress {
  selfie: boolean;
  addressStatus?: AddressReview;
  address?: string;
  proof?: string;
}

export interface PayoutAccount {
  id: string;
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  isDefault: boolean;
}
