import { Router, type IRouter } from "express";
import { db, carsTable } from "@workspace/db";
import { and, eq, gte, lte, type SQL } from "drizzle-orm";
import {
  GetMarketAnalysisQueryParams,
  GetDepreciationCurveQueryParams,
  RecommendByBudgetQueryParams,
} from "@workspace/api-zod";
import { findSimilarCars } from "../lib/predictor";

const router: IRouter = Router();

router.get("/market/insights", async (_req, res) => {
  const rows = await db.select().from(carsTable);
  const byBrand = new Map<string, { sum: number; count: number; resale: number }>();
  for (const r of rows) {
    const e = byBrand.get(r.brand) ?? { sum: 0, count: 0, resale: 0 };
    e.sum += r.price;
    e.count += 1;
    e.resale += r.resaleScore;
    byBrand.set(r.brand, e);
  }
  const list = [...byBrand.entries()].map(([brand, v]) => ({
    brand,
    avg: v.sum / v.count,
    count: v.count,
    resale: v.resale / v.count,
  }));
  const cheapest = [...list].sort((a, b) => a.avg - b.avg).slice(0, 5).map((b) => ({ brand: b.brand, value: Math.round(b.avg) }));
  const mostExpensive = [...list].sort((a, b) => b.avg - a.avg).slice(0, 5).map((b) => ({ brand: b.brand, value: Math.round(b.avg) }));
  const bestResale = [...list].sort((a, b) => b.resale - a.resale).slice(0, 5).map((b) => ({ brand: b.brand, value: Math.round(b.resale) }));
  const mostListed = [...list].sort((a, b) => b.count - a.count).slice(0, 5).map((b) => ({ brand: b.brand, value: b.count }));
  res.json({ cheapest, mostExpensive, bestResale, mostListed });
});

router.get("/market/analysis", async (req, res) => {
  const params = GetMarketAnalysisQueryParams.parse(req.query);
  const conds: SQL[] = [];
  if (params.brand) conds.push(eq(carsTable.brand, params.brand));
  if (params.yearMin !== undefined) conds.push(gte(carsTable.year, params.yearMin));
  if (params.yearMax !== undefined) conds.push(lte(carsTable.year, params.yearMax));
  if (params.priceMin !== undefined) conds.push(gte(carsTable.price, params.priceMin));
  if (params.priceMax !== undefined) conds.push(lte(carsTable.price, params.priceMax));
  const rows = await db.select().from(carsTable).where(conds.length ? and(...conds) : undefined);

  const brandMap = new Map<string, { sum: number; count: number }>();
  const fuelMap = new Map<string, { sum: number; count: number }>();
  const yearMap = new Map<number, { sum: number; count: number }>();
  const demandMap = new Map<number, number>();
  for (const r of rows) {
    const b = brandMap.get(r.brand) ?? { sum: 0, count: 0 };
    b.sum += r.price; b.count += 1; brandMap.set(r.brand, b);
    const f = fuelMap.get(r.fuelType) ?? { sum: 0, count: 0 };
    f.sum += r.price; f.count += 1; fuelMap.set(r.fuelType, f);
    const y = yearMap.get(r.year) ?? { sum: 0, count: 0 };
    y.sum += r.price; y.count += 1; yearMap.set(r.year, y);
    demandMap.set(r.year, (demandMap.get(r.year) ?? 0) + 1);
  }

  res.json({
    totalListings: rows.length,
    priceByBrand: [...brandMap.entries()]
      .map(([brand, v]) => ({ brand, averagePrice: Math.round(v.sum / v.count), count: v.count }))
      .sort((a, b) => b.averagePrice - a.averagePrice),
    priceByFuel: [...fuelMap.entries()]
      .map(([fuelType, v]) => ({ fuelType, averagePrice: Math.round(v.sum / v.count), count: v.count }))
      .sort((a, b) => b.averagePrice - a.averagePrice),
    priceByYear: [...yearMap.entries()]
      .map(([year, v]) => ({ year, averagePrice: Math.round(v.sum / v.count), count: v.count }))
      .sort((a, b) => a.year - b.year),
    demandTrend: [...demandMap.entries()]
      .map(([year, listings]) => ({ year, listings }))
      .sort((a, b) => a.year - b.year),
  });
});

router.get("/market/depreciation", async (req, res) => {
  const { brand, model } = GetDepreciationCurveQueryParams.parse(req.query);
  const rows = await db
    .select()
    .from(carsTable)
    .where(and(eq(carsTable.brand, brand), eq(carsTable.model, model)));
  const CURRENT = 2026;
  const ageMap = new Map<number, { sum: number; count: number }>();
  for (const r of rows) {
    const age = Math.max(0, CURRENT - r.year);
    const e = ageMap.get(age) ?? { sum: 0, count: 0 };
    e.sum += r.price; e.count += 1; ageMap.set(age, e);
  }
  const points = [...ageMap.entries()]
    .map(([age, v]) => ({ age, price: Math.round(v.sum / v.count) }))
    .sort((a, b) => a.age - b.age);

  let annualDepreciationPct = 12;
  if (points.length >= 2) {
    const first = points[0];
    const last = points[points.length - 1];
    if (first && last && last.age > first.age && first.price > 0) {
      const ratio = last.price / first.price;
      const years = last.age - first.age;
      annualDepreciationPct = Math.max(0, Math.round((1 - Math.pow(ratio, 1 / years)) * 100));
    }
  }

  res.json({ brand, model, annualDepreciationPct, points });
});

router.get("/market/budget", async (req, res) => {
  const { budget } = RecommendByBudgetQueryParams.parse(req.query);
  const recs = await findSimilarCars("", "", budget, 8);
  res.json({ recommendations: recs });
});

export default router;
