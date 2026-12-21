// Shared by client (cart UI) and server (order validation).
export function computeShipping(
  subtotal: number,
  allFreeShipping: boolean,
  settings: { freeShippingThresholdUsd: number; flatShippingUsd: number },
) {
  if (subtotal === 0) return 0;
  if (allFreeShipping || subtotal >= settings.freeShippingThresholdUsd) return 0;
  return settings.flatShippingUsd;
}

// Demo shipping calculator for the Logistics page (USD). Tune the rates in production.
export function estimateShipping(weightKg: number, goodsValueUsd: number, method: "air" | "sea") {
  const perKg = method === "air" ? 9 : 3.2;
  const minimum = method === "air" ? 15 : 25;
  const freight = Math.max(minimum, weightKg * perKg);
  const serviceFee = goodsValueUsd * 0.05;
  return { freight, serviceFee, total: freight + serviceFee };
}
