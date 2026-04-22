import { db, carsTable, type Car } from "@workspace/db";
import { sql, eq, and, gte, lte } from "drizzle-orm";

export type PredictInput = {
  brand: string;
  model: string;
  year: number;
  kmsDriven: number;
  fuelType: string;
  transmission: string;
  ownerType: string;
};

const CURRENT_YEAR = 2026;

const ownerFactor: Record<string, number> = {
  "First Owner": 1.0,
  "Second Owner": 0.9,
  "Third Owner": 0.78,
  "Fourth & Above Owner": 0.65,
};

const fuelFactor: Record<string, number> = {
  Petrol: 1.0,
  Diesel: 1.05,
  CNG: 0.92,
  Electric: 1.15,
  LPG: 0.88,
};

const transmissionFactor: Record<string, number> = {
  Manual: 1.0,
  Automatic: 1.12,
};

function ageDepreciation(year: number): number {
  const age = Math.max(0, CURRENT_YEAR - year);
  return Math.pow(0.88, age);
}

function kmsFactor(kms: number): number {
  if (kms <= 20000) return 1.05;
  if (kms <= 50000) return 1.0;
  if (kms <= 80000) return 0.92;
  if (kms <= 120000) return 0.82;
  return 0.7;
}

export async function loadCarsForBrandModel(brand: string, model: string): Promise<Car[]> {
  return db.select().from(carsTable).where(and(eq(carsTable.brand, brand), eq(carsTable.model, model)));
}

export async function loadCarsForBrand(brand: string): Promise<Car[]> {
  return db.select().from(carsTable).where(eq(carsTable.brand, brand));
}

export async function predictPrice(input: PredictInput): Promise<{
  estimatedPrice: number;
  priceMin: number;
  priceMax: number;
  marketAverage: number;
  verdict: string;
  verdictTone: "good" | "fair" | "warn";
  depreciationPerYear: number;
}> {
  const sameModel = await loadCarsForBrandModel(input.brand, input.model);
  let basePrice: number;
  if (sameModel.length > 0) {
    basePrice = sameModel.reduce((s, c) => s + c.price, 0) / sameModel.length;
  } else {
    const sameBrand = await loadCarsForBrand(input.brand);
    if (sameBrand.length > 0) {
      basePrice = sameBrand.reduce((s, c) => s + c.price, 0) / sameBrand.length;
    } else {
      const all = await db.select({ avg: sql<number>`avg(${carsTable.price})` }).from(carsTable);
      basePrice = Number(all[0]?.avg ?? 500000);
    }
  }

  const factor =
    ageDepreciation(input.year) *
    kmsFactor(input.kmsDriven) *
    (ownerFactor[input.ownerType] ?? 0.95) *
    (fuelFactor[input.fuelType] ?? 1.0) *
    (transmissionFactor[input.transmission] ?? 1.0);

  const estimatedPrice = Math.round(basePrice * factor);
  const priceMin = Math.round(estimatedPrice * 0.92);
  const priceMax = Math.round(estimatedPrice * 1.08);
  const marketAverage = Math.round(basePrice);

  let verdict = "Good market value";
  let verdictTone: "good" | "fair" | "warn" = "good";
  const ratio = estimatedPrice / marketAverage;
  if (ratio < 0.85) {
    verdict = "Underpriced — likely a great deal";
    verdictTone = "good";
  } else if (ratio < 1.05) {
    verdict = "Good market value";
    verdictTone = "good";
  } else if (ratio < 1.2) {
    verdict = "Fairly priced for the condition";
    verdictTone = "fair";
  } else {
    verdict = "Slightly overpriced versus the market";
    verdictTone = "warn";
  }

  const age = Math.max(1, CURRENT_YEAR - input.year);
  const depreciationPerYear = Math.round((basePrice - estimatedPrice) / age);

  return { estimatedPrice, priceMin, priceMax, marketAverage, verdict, verdictTone, depreciationPerYear };
}

export async function findSimilarCars(brand: string, model: string, targetPrice: number, limit = 6) {
  const minP = targetPrice * 0.8;
  const maxP = targetPrice * 1.2;
  const rows = await db
    .select()
    .from(carsTable)
    .where(and(gte(carsTable.price, minP), lte(carsTable.price, maxP)));
  return rows
    .filter((r) => !(r.brand === brand && r.model === model))
    .sort((a, b) => Math.abs(a.price - targetPrice) - Math.abs(b.price - targetPrice))
    .slice(0, limit)
    .map((c) => ({
      brand: c.brand,
      model: c.model,
      year: c.year,
      price: c.price,
      fuelType: c.fuelType,
      transmission: c.transmission,
      kmsDriven: c.kmsDriven,
    }));
}
