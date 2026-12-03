import { ConfirmSheet } from '@/components/shared/ConfirmSheet';
import { PinSheet } from '@/components/shared/PinSheet';
import { escrowCopy } from '@/constants/escrowCopy';
import { useWallet } from '@/hooks/useMoney';
import { dealPricing } from '@/lib/mock/escrowPricing';
import type { EscrowDeal } from '@/types/domain/escrow';
import { formatMinor, money } from '@/utils/money';
import type { useDealDetail } from './useDealDetail';

export function OrderConfirmations({ deal, model }: { deal: EscrowDeal; model: ReturnType<typeof useDealDetail> }) {
  const { prompt, setPrompt, beginPayment, pin, settle, action, payment } = model;
  const close = () => setPrompt(null);
  const funding = prompt === 'fund';
  const price = dealPricing(deal.amount);
  const wallet = useWallet('NGN');
  const short = funding && wallet.available.amount < price.buyerTotal;
  const naira = (value: number) => formatMinor(value, 'NGN');

  return (
    <>
      <ConfirmSheet
        open={funding || prompt === 'release'} onClose={close} title={funding ? escrowCopy.fundAction : 'Release funds'}
        lines={funding ? [
          { label: escrowCopy.protectedFunds, value: naira(price.principal) },
          { label: 'Buyer fee', value: naira(price.buyerFee) },
          { label: 'Available balance', value: naira(wallet.available.amount) },
        ] : [
          { label: 'Agreed price', value: naira(price.principal) },
          { label: 'Seller fee', value: naira(price.sellerFee) },
        ]}
        total={money(funding ? price.buyerTotal : price.sellerNet, 'NGN')}
        totalLabel={funding ? 'You pay' : 'Seller receives'}
        note={short ? 'Your available balance is too low for this deal.' : funding
          ? 'The deal amount stays on hold until the deal is settled.'
          : 'Only release funds after checking the delivery against the agreed terms.'}
        confirmLabel="Enter PIN" disabled={short} onConfirm={() => beginPayment(funding ? 'fund' : 'release')}
      />
      <ConfirmSheet
        open={prompt === 'cancel'} onClose={close} title="Cancel this deal?"
        lines={[]} note="The invitation will close. No money has been held."
        confirmVariant="danger" confirmLabel={escrowCopy.cancelAction} loading={action.isPending}
        onConfirm={() => action.mutate({ type: 'cancel' })}
      />
      <PinSheet gate={pin} onSubmit={(value) => {
        pin.setSubmitting(true);
        settle.mutate(value);
      }} subtitle={payment === 'fund' ? 'Confirm funding this deal.' : 'Confirm release to the seller.'} />
    </>
  );
}
