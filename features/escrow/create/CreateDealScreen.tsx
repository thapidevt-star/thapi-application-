import { View } from 'react-native';
import { Redirect } from 'expo-router';

import { ConfirmSheet } from '@/components/shared/ConfirmSheet';
import { AmountInput } from '@/components/ui/AmountInput';
import { Button } from '@/components/ui/Button';
import { Segmented } from '@/components/ui/Chip';
import { DateField } from '@/components/ui/DateField';
import { Input } from '@/components/ui/Input';
import { KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/Text';
import { escrowCopy } from '@/constants/escrowCopy';
import { useSession } from '@/hooks/useSession';
import { formatMinor, money } from '@/utils/money';
import { layout } from '../escrowLayout';
import { useCreateDeal } from './useCreateDeal';

const ROLES = [{ value: 'buyer', label: 'I’m buying' }, { value: 'seller', label: 'I’m selling' }] as const;
const KINDS = [{ value: 'product', label: 'Product' }, { value: 'service', label: 'Service' }] as const;
const naira = (amount: number) => formatMinor(amount, 'NGN');

export default function CreateDealScreen() {
  const form = useCreateDeal();
  const { status, atLeastTier } = useSession();
  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;
  if (!atLeastTier('TIER_2')) return <Redirect href="/kyc" />;
  const buying = form.role === 'buyer';
  const product = form.kind === 'product';

  return (
    <Screen>
      <ScreenHeader title={escrowCopy.createAction} />
      <KeyboardScroll
        contentContainerStyle={layout.content}
        footer={<Button label="Review terms" size="lg" fullWidth onPress={() => form.setReview(true)} disabled={!form.ready} />}
      >
        <View style={layout.copy}>
          <AppText variant="titleLg">Set the terms</AppText>
          <AppText variant="body" tone="muted">Agree on the price, deadline and what counts as delivery.</AppText>
        </View>
        <View style={layout.section}>
          <AppText variant="label" tone="muted">Your role</AppText>
          <Segmented options={ROLES} value={form.role} onChange={form.setRole} accessibilityLabel="Your role" />
        </View>
        <View style={layout.section}>
          <AppText variant="label" tone="muted">Deal type</AppText>
          <Segmented options={KINDS} value={form.kind} onChange={form.setKind} accessibilityLabel="Deal type" />
        </View>
        <Input label={buying ? 'Seller name' : 'Buyer name'} placeholder="Full name" value={form.counterparty} onChangeText={form.setCounterparty} maxLength={80} />
        <Input label="Deal title" placeholder={product ? 'What are you buying or selling?' : 'What service is being provided?'} value={form.title} onChangeText={form.setTitle} maxLength={80} />
        <Input label={product ? 'Item and delivery terms' : 'Scope and deliverables'}
          placeholder={product ? 'Condition, quantity and handover details' : 'Deliverables and acceptance criteria'} multiline
          value={form.description} onChangeText={form.setDescription} maxLength={800} />
        <AmountInput label="Agreed price" currency="NGN" value={form.amount} onChange={form.setAmount} />
        <DateField label="Delivery deadline" value={form.deadline} onChange={form.setDeadline} minimumDate={new Date()} />
      </KeyboardScroll>

      <ConfirmSheet
        open={form.review} onClose={() => form.setReview(false)} title="Review your deal"
        total={money(buying ? form.pricing.buyerTotal : form.pricing.sellerNet, 'NGN')}
        totalLabel={buying ? 'Buyer pays' : 'Seller receives'}
        lines={[
          { label: 'Agreed price', value: naira(form.pricing.principal) },
          { label: 'Buyer fee', value: naira(form.pricing.buyerFee) },
          { label: 'Seller fee', value: naira(form.pricing.sellerFee) },
        ]}
        note="Both parties review the same terms before funds are held."
        confirmLabel="Create invitation"
        loading={form.create.isPending}
        onConfirm={() => form.create.mutate()}
      />
    </Screen>
  );
}
