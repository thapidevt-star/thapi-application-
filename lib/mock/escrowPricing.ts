export function dealPricing(principal: number) {
  const buyerFee = Math.round(principal * 200 / 10_000);
  const sellerFee = Math.round(principal * 250 / 10_000);
  return { principal, buyerFee, sellerFee, buyerTotal: principal + buyerFee, sellerNet: principal - sellerFee };
}
