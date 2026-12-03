import type { KycTier } from './auth';
import type { VirtualAccount } from './deposits';



export type KycSubmissionStatus = 'NOT_STARTED' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';

export interface KycSubmission {
  targetTier: Exclude<KycTier, 'TIER_0'>;
  status: KycSubmissionStatus;
  submittedAt: string | null;
  rejectionReason: string | null;
}

export interface KycStatus {
  tier: KycTier;
  submissions: KycSubmission[];
}

export type KycDocumentType =
  | 'NIN_SLIP'
  | 'DRIVERS_LICENCE'
  | 'VOTERS_CARD'
  | 'INTERNATIONAL_PASSPORT'
  | 'UTILITY_BILL'
  | 'SELFIE';

export interface KycTier2Body {
  nin: string;
  documents: { type: KycDocumentType }[];
}

export interface UpdateProfileBody {
  dateOfBirth?: string;
  address?: string;
}

export interface BvnVerifyResult {
  kycTier: KycTier;
  kycStatus: 'APPROVED';
  virtualAccount: VirtualAccount;
}
