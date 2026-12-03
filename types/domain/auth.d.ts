import type { ObjectId } from './common';



export type UserStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED' | 'CLOSED';

export type KycTier = 'TIER_0' | 'TIER_1' | 'TIER_2' | 'TIER_3';

export interface Profile {
  id: ObjectId;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  status: UserStatus;
  kycTier: KycTier;
  emailVerified: boolean;
  phoneVerified: boolean;
  hasPin: boolean;
  twoFactorEnabled: boolean;
  createdAt: string;
}

export interface RegisterBody {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  password: string;
}

export interface LoginBody {
  identifier: string;
  password: string;
}

export interface ChangePasswordBody {
  currentPassword: string;
  newPassword: string;
}

export interface SetPinBody {
  pin: string;
  password: string;
}

export interface ForgotPasswordBody {
  identifier: string;
}

export interface VerifyPasswordResetBody {
  identifier: string;
  code: string;
}

export interface PasswordResetGrant {
  resetToken: string;
  expiresIn: number;
}

export interface ResetPasswordBody {
  identifier: string;
  resetToken: string;
  newPassword: string;
}
