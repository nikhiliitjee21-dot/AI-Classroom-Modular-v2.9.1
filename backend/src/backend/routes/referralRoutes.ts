/**
 * referralRoutes.ts
 * Deterministic server-side referral discount & tiered commission calculation endpoints.
 */
import { Router, Request, Response } from "express";

const router = Router();

export function calculateServerReferralBreakdown({
  planPriceINR,
  level1Percent = 20,
  level5Percent = 2,
  discountPercent = 10,
}: {
  planPriceINR: number;
  level1Percent?: number;
  level5Percent?: number;
  discountPercent?: number;
}) {
  const price = Math.max(0, Number(planPriceINR) || 0);
  const dPct = Math.max(0, Math.min(100, Number(discountPercent) || 0));
  const l1Pct = Math.max(0, Math.min(100, Number(level1Percent) || 0));
  const l5Pct = Math.max(0, Math.min(100, Number(level5Percent) || 0));

  const discountAmountINR = price > 0 && dPct > 0 ? Math.max(1, Math.round((price * dPct) / 100)) : 0;
  const payableAmountINR = Math.max(0, price - discountAmountINR);
  const commissionBase = payableAmountINR > 0 ? payableAmountINR : price;
  const level1Reward = commissionBase > 0 && l1Pct > 0 ? Math.max(1, Math.round((commissionBase * l1Pct) / 100)) : 0;
  const level5Reward = commissionBase > 0 && l5Pct > 0 ? Math.max(1, Math.round((commissionBase * l5Pct) / 100)) : 0;

  return {
    planPriceINR: price,
    discountPercent: dPct,
    discountAmountINR,
    payableAmountINR,
    level1Percent: l1Pct,
    level1Reward,
    level5Percent: l5Pct,
    level5Reward,
  };
}

router.get("/api/referrals/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    service: "referral-payout-engine",
    endpoints: ["/api/referrals/health", "/api/referrals/calculate"],
  });
});

router.post("/api/referrals/calculate", (req: Request, res: Response) => {
  const { planPriceINR, level1Percent, level5Percent, discountPercent } = req.body || {};
  const price = Number(planPriceINR);
  if (!Number.isFinite(price) || price <= 0) {
    res.status(400).json({ error: "planPriceINR must be a positive number." });
    return;
  }
  const result = calculateServerReferralBreakdown({
    planPriceINR: price,
    level1Percent,
    level5Percent,
    discountPercent,
  });
  res.json(result);
});

export default router;
