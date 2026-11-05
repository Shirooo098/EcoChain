/**
 * Material Rate Multiplier seam.
 *
 * The active multiplier configuration is Admin-owned (managed via the
 * admin settings endpoints); until that configuration store is wired up,
 * these canonical defaults are the active rates. Swapping this module's
 * source to the database/Redis-backed configuration must not change the
 * `resolveActiveMaterialRates()` contract.
 */

export interface MaterialRate {
  /** Eco-Points awarded per gram of a `good`-quality item of this type. */
  pointsPerGram: number;
  /** Factor applied when the item's Quality State is `bad`. */
  badQualityFactor: number;
}

// Base types mirror the YOLO class prefixes in ml-service/src/domain.py
// (`pet_bottle_good` -> `pet_bottle`, ...).
export const BASE_MATERIAL_TYPES = [
  "aluminum_can",
  "hdpe",
  "paper_cup",
  "pet_bottle",
  "plastic_cup",
  "tin_can",
] as const;

export type BaseMaterialType = (typeof BASE_MATERIAL_TYPES)[number];

export const DEFAULT_MATERIAL_RATES: Record<BaseMaterialType, MaterialRate> = {
  aluminum_can: { pointsPerGram: 0.05, badQualityFactor: 0.5 },
  hdpe: { pointsPerGram: 0.02, badQualityFactor: 0.5 },
  paper_cup: { pointsPerGram: 0.01, badQualityFactor: 0.5 },
  pet_bottle: { pointsPerGram: 0.02, badQualityFactor: 0.5 },
  plastic_cup: { pointsPerGram: 0.01, badQualityFactor: 0.5 },
  tin_can: { pointsPerGram: 0.04, badQualityFactor: 0.5 },
};

// ponytail: constants until the Admin multiplier config store lands; swap
// this export's source to DB/Redis when it does — callers don't change.
