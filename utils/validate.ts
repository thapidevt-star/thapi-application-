export { NIGERIAN_PHONE, phoneSchema, emailSchema, nameSchema, phoneDigits, detectNetwork, formatPhoneInput } from './validation/contact';
export type { MobileNetwork } from './validation/contact';
export { passwordSchema, personalDataMatch, registerSchema, accountIdentifierSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema, changePasswordSchema } from './validation/auth';
export type { PersonalData, RegisterForm, LoginForm, ForgotPasswordForm, ResetPasswordForm } from './validation/auth';
export { bvnSchema, ninSchema, profileDetailsSchema } from './validation/identity';
export { accountNumberSchema, narrationSchema } from './validation/transfer';
export { PIN_MAX_LENGTH, TRANSACTION_PIN_LENGTH, transactionPinError } from './validation/pin';
