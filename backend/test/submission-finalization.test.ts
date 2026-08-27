import { beforeEach, describe, expect, it, vi } from "vitest";

const harness = vi.hoisted(() => ({
  db: { transaction: vi.fn() },
  credit: vi.fn(),
}));

vi.mock("../src/lib/db", () => ({ db: harness.db }));
vi.mock("../src/lib/points-ledger", () => ({ credit: harness.credit }));
vi.mock("drizzle-orm", async () => {
  const actual =
    await vi.importActual<typeof import("drizzle-orm")>("drizzle-orm");
  return {
    ...actual,
    and: (...parts: unknown[]) => ({ kind: "and", parts }),
    eq: (column: { name?: string }, value: unknown) => ({
      kind: "eq",
      column: column?.name,
      value,
    }),
    gt: (column: { name?: string }, value: unknown) => ({
      kind: "gt",
      column: column?.name,
      value,
    }),
    or: (...parts: unknown[]) => ({ kind: "or", parts }),
  };
});

import {
  KioskSubmissionError,
  finalizeKioskSubmission,
  scoreSubmissionItems,
} from "../src/modules/kiosks/submission-finalization";

const materialRateMultipliers = {
  pet_bottle: { pointsPerGram: 0.02, badQualityFactor: 0.5 },
};

beforeEach(() => vi.clearAllMocks());

function fakeTransaction(options: {
  replayRows?: unknown[];
  reservationRows?: unknown[];
  priorReservationRows?: unknown[];
  userRows?: unknown[];
}) {
  const whereCalls: unknown[] = [];
  const lockCalls: string[] = [];
  const inserts: unknown[] = [];
  const updates: unknown[] = [];
  const tx = {
    select: vi.fn((selection?: Record<string, unknown>) => {
      const rows =
        selection && "total" in selection
          ? (options.replayRows ?? [])
          : selection && "authMethod" in selection
            ? (options.priorReservationRows ?? [])
            : selection && "pointsBalance" in selection
              ? (options.userRows ?? [])
              : (options.reservationRows ?? []);
      const query = {
        from: vi.fn(() => query),
        where: vi.fn((predicate: unknown) => {
          whereCalls.push(predicate);
          return query;
        }),
        for: vi.fn((lock: string) => {
          lockCalls.push(lock);
          return query;
        }),
        limit: vi.fn(async () => rows),
      };
      return query;
    }),
    insert: vi.fn((table: unknown) => ({
      values: vi.fn(async (values: unknown) => inserts.push({ table, values })),
    })),
    update: vi.fn((table: unknown) => ({
      set: vi.fn((values: unknown) => ({
        where: vi.fn(async (predicate: unknown) =>
          updates.push({ table, values, predicate }),
        ),
      })),
    })),
  };
  return { tx, whereCalls, lockCalls, inserts, updates };
}

describe("submission finalization scoring", () => {
  it("scores good and bad items using the reservation snapshot", () => {
    expect(
      scoreSubmissionItems(
        [
          {
            materialType: "pet_bottle",
            qualityState: "good",
            measuredWeightGrams: 100,
          },
          {
            materialType: "pet_bottle",
            qualityState: "bad",
            measuredWeightGrams: 100,
          },
        ],
        materialRateMultipliers,
      ),
    ).toMatchObject([
      { awardedPoints: 2, measuredWeightGrams: 100 },
      { awardedPoints: 1, measuredWeightGrams: 100 },
    ]);
  });

  it("rejects malformed items and rate snapshots", () => {
    expect(() => scoreSubmissionItems([], materialRateMultipliers)).toThrow(
      KioskSubmissionError,
    );
    expect(() =>
      scoreSubmissionItems(
        [
          {
            materialType: "glass",
            qualityState: "good",
            measuredWeightGrams: 1,
          },
        ],
        materialRateMultipliers,
      ),
    ).toThrow(KioskSubmissionError);
    expect(() =>
      scoreSubmissionItems(
        [
          {
            materialType: "pet_bottle",
            qualityState: "good",
            measuredWeightGrams: 1,
          },
        ],
        { pet_bottle: { pointsPerGram: Number.NaN, badQualityFactor: 0.5 } },
      ),
    ).toThrow(KioskSubmissionError);
  });
});

describe("submission finalization transaction", () => {
  it("scopes and locks the reservation, then persists, credits, and closes atomically", async () => {
    const fake = fakeTransaction({
      reservationRows: [
        {
          id: "reservation-1",
          userId: "user-1",
          kioskId: "kiosk-1",
          authMethod: "qr",
          rateSnapshot: materialRateMultipliers,
          status: "open",
          createdAt: new Date(),
          retryExpiresAt: null,
        },
      ],
    });
    harness.db.transaction.mockImplementationOnce(async (callback) =>
      callback(fake.tx),
    );
    harness.credit.mockResolvedValueOnce(7);

    const result = await finalizeKioskSubmission({
      kioskId: "kiosk-1",
      reservationId: "reservation-1",
      clientSubmissionId: "submission-key",
      items: [
        {
          materialType: "pet_bottle",
          qualityState: "good",
          measuredWeightGrams: 350,
        },
      ],
    });

    expect(result).toMatchObject({
      points: 7,
      balance: 7,
      replayed: false,
      authMethod: "qr",
    });
    expect(fake.lockCalls).toContain("update");
    expect(JSON.stringify(fake.whereCalls)).toContain("kiosk-1");
    expect(fake.inserts).toHaveLength(2);
    expect(harness.credit).toHaveBeenCalledOnce();
    expect(fake.updates[0]).toMatchObject({ values: { status: "submitted" } });
  });

  it("returns an idempotent replay without crediting again", async () => {
    const fake = fakeTransaction({
      replayRows: [
        {
          id: "submission-1",
          total: 9,
          reservationId: "reservation-1",
          userId: "user-1",
        },
      ],
      priorReservationRows: [{ authMethod: "sms" }],
    });
    harness.db.transaction.mockImplementationOnce(async (callback) =>
      callback(fake.tx),
    );

    const result = await finalizeKioskSubmission({
      kioskId: "kiosk-1",
      reservationId: "reservation-1",
      clientSubmissionId: "submission-key",
      items: [],
    });

    expect(result).toMatchObject({
      id: "submission-1",
      points: 9,
      replayed: true,
      authMethod: "sms",
    });
    expect(harness.credit).not.toHaveBeenCalled();
    expect(fake.inserts).toHaveLength(0);
  });
});
