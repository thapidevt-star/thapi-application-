import type {
  AppNotification, KycSubmission, NotificationPreferences, Profile,
  Transaction, UpdateProfileBody, VirtualAccount, Wallet,
} from '@/types/domain';
import type { PayoutAccount, VerificationProgress } from '@/types/domain/accountSetup';
import type { EscrowCase, EscrowDeal } from '@/types/domain/escrow';

export interface MockAccount {
  profile: Profile;
  passwordHash: string | null;
  profileDetails: UpdateProfileBody;
  wallets: Wallet[];
  transactions: Transaction[];
  kycSubmissions: KycSubmission[];
  virtualAccount: VirtualAccount | null;
  notifications: AppNotification[];
  notificationPreferences?: NotificationPreferences;
  supportTickets?: { reference: string; message: string; createdAt: string }[];
  payouts?: PayoutAccount[];
  verification?: VerificationProgress;
  escrow?: { deals: EscrowDeal[]; cases: EscrowCase[] };
}

export interface MockState {
  labelVersion?: number;
  activeId: string | null;
  accounts: Record<string, MockAccount>;
}
