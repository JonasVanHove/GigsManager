import { describe, expect, it } from "vitest";
import { summarizeDashboardFinancials } from "@/lib/dashboard-financials";

describe("dashboard financial summary", () => {
  it("aggregates pending amounts by band in first-seen order", () => {
    const makeGig = (
      performers: string,
      performanceFee: number,
      advanceReceivedByManager = 0
    ) => ({
      paymentReceived: false,
      bandPaid: false,
      managerHandlesDistribution: false,
      performers,
      isCharity: false,
      advanceReceivedByManager,
      advanceToMusicians: 0,
      performanceFee,
      technicalFee: 0,
      managerBonusType: "fixed" as const,
      managerBonusAmount: 0,
      numberOfMusicians: 1,
      claimPerformanceFee: true,
      claimTechnicalFee: false,
      technicalFeeClaimAmount: null,
    });

    const summary = summarizeDashboardFinancials([
      makeGig("Band A", 120, 20),
      makeGig("Band B", 80),
      makeGig("Band A", 50),
    ]);

    expect(summary.pendingByBand).toEqual([
      { band: "Band A", amount: 150, count: 2 },
      { band: "Band B", amount: 80, count: 1 },
    ]);
  });

  it("counts income as received only after the band payout has been marked", () => {
    const gigs = [
      {
        id: "client-paid-but-unpaid",
        paymentReceived: true,
        bandPaid: false,
        bandPaidDate: null,
        performanceFee: 1000,
        technicalFee: 0,
        managerBonusType: "fixed",
        managerBonusAmount: 0,
        numberOfMusicians: 1,
        claimPerformanceFee: true,
        claimTechnicalFee: false,
        technicalFeeClaimAmount: null,
        advanceReceivedByManager: 0,
        advanceToMusicians: 0,
        isCharity: false,
        performers: "Band A",
        managerHandlesDistribution: false,
      },
      {
        id: "band-paid",
        paymentReceived: true,
        bandPaid: true,
        bandPaidDate: "2026-01-02",
        performanceFee: 2000,
        technicalFee: 0,
        managerBonusType: "fixed",
        managerBonusAmount: 0,
        numberOfMusicians: 1,
        claimPerformanceFee: true,
        claimTechnicalFee: false,
        technicalFeeClaimAmount: null,
        advanceReceivedByManager: 0,
        advanceToMusicians: 0,
        isCharity: false,
        performers: "Band B",
        managerHandlesDistribution: false,
      },
    ] as any;

    const summary = summarizeDashboardFinancials(gigs);

    expect(summary.totalEarningsReceived).toBe(2000);
    expect(summary.totalEarningsPending).toBe(1000);
  });
});
