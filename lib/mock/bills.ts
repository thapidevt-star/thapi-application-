import type { BillQuoteBody, PayBillBody, PayBillResult, ServiceKind, VerifyBillBody, VerifyBillResult } from '@/types/domain';

import { BILL_SERVICES, getBillVariations } from './billCatalogue';
import { recordTransfer } from './ledger';
import { withPin } from './operations';
import { createQuoteBook, makeQuote } from './quotes';

const quotes = createQuoteBook<BillQuoteBody>();
const DEMO_METER_TOKEN = '0000 0000 0000 0000 0000';

async function verify(body: VerifyBillBody): Promise<VerifyBillResult> {
  const service = BILL_SERVICES.find(({ id }) => id === body.serviceId);
  if (!service || !/^\d{3,16}$/.test(body.beneficiary.trim())) {
    return { valid: false, name: null, details: {} };
  }

  return {
    valid: true,
    name: 'Chidi Nwosu',
    details: service.kind === 'ELECTRICITY'
      ? { tariff: body.variant === 'prepaid' ? 'Prepaid' : 'Postpaid', address: '12 Market Road, Lagos' }
      : { currentPackage: getBillVariations(service.id)[0]?.name ?? 'Current package' },
  };
}

async function quote(body: BillQuoteBody) {
  const plan = body.variationId && body.serviceId
    ? getBillVariations(body.serviceId).find((entry) => entry.id === body.variationId)
    : undefined;

  const amount = (plan?.price ?? body.amount ?? 0) * (body.quantity ?? 1);
  const fees = ['BILL_CABLE', 'BILL_ELECTRICITY'].includes(body.txType)
    ? [{ code: 'SERVICE_FEE', label: 'Service fee', amount: 10_000 }]
    : [];

  return quotes.save(makeQuote(amount, fees, body.quantity), body);
}

function pay(body: PayBillBody, key: string): Promise<PayBillResult> {
  return withPin('bill', key, body.pin, (account) =>
    quotes.consume(body.quoteReference, (price, details) => {
      const token = details.txType === 'BILL_ELECTRICITY' && details.variant === 'prepaid' ? DEMO_METER_TOKEN : null;
      const transaction = recordTransfer(account, {
        type: details.txType,
        amount: price.amount,
        fees: price.fees,
        beneficiary: details.beneficiary,
        beneficiaryName: details.beneficiaryName,
        quantity: price.quantity,
        deliverable: token ? { display: token, items: [{ serial: null, pin: token }] } : null,
      });
      return { transaction, token };
    })
  );
}

export const mockBills = {
  services: async (kind?: ServiceKind) => BILL_SERVICES.filter((service) => !kind || service.kind === kind),
  variations: async (serviceId: string) => getBillVariations(serviceId),
  verify,
  quote,
  pay,
};
