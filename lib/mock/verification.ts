import { AppError } from '@/lib/errors';
import type { VerificationProgress } from '@/types/domain/accountSetup';

import { nairaWallet, setWalletBalance } from './ledger';
import { virtualAccountFor } from './seed';
import { isoNow, requireAccount, updateAccount } from './state';
import type { MockAccount } from './types';

function verificationFor(account: MockAccount): VerificationProgress {
  return account.verification ?? (account.profile.kycTier === 'TIER_2' || account.profile.kycTier === 'TIER_3'
    ? { selfie: true, addressStatus: 'approved' } : { selfie: false });
}

function reject(message: string): never {
  throw new AppError({ status: 422, code: 'VERIFICATION_REQUIRED', message });
}

export const mockVerification = {
  progress: async () => verificationFor(requireAccount()),
  verifyIdentity: async (value: string) => updateAccount((account) => {
    if (!/^\d{11}$/.test(value)) reject('Enter an 11-digit identity number.');
    if (account.profile.kycTier === 'TIER_0') {
      account.profile.kycTier = 'TIER_1';
      account.kycSubmissions.push({ targetTier: 'TIER_1', status: 'APPROVED', submittedAt: isoNow(), rejectionReason: null });
    }
    return account.profile;
  }),
  completeSelfie: async () => updateAccount((account) => {
    if (account.profile.kycTier === 'TIER_0') reject('Verify your identity number first.');
    account.verification = { ...verificationFor(account), selfie: true };
    return account.verification;
  }),
  submitAddress: async (address: string, proof: string) => updateAccount((account) => {
    const current = verificationFor(account);
    if (!current.selfie) reject('Complete the selfie check first.');
    account.verification = { ...current, address, proof, addressStatus: 'submitted' };
    return account.verification;
  }),
  reviewAddress: async () => updateAccount((account) => {
    const current = verificationFor(account);
    if (current.addressStatus !== 'submitted') reject('Submit your proof of address first.');
    account.verification = { ...current, addressStatus: 'approved' };
    account.profileDetails.address = current.address;
    account.profile.kycTier = 'TIER_2';
    account.kycSubmissions = account.kycSubmissions.filter((entry) => entry.targetTier !== 'TIER_2');
    account.kycSubmissions.push({ targetTier: 'TIER_2', status: 'APPROVED', submittedAt: isoNow(), rejectionReason: null });
    account.virtualAccount ??= virtualAccountFor(account.profile);
    const wallet = nairaWallet(account);
    setWalletBalance(wallet, wallet.balance.amount, 0);
    return account.profile;
  }),
};
