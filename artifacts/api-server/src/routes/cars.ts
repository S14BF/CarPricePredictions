import { Router, type IRouter } from "express";
import { db, carsTable } from "@workspace/db";
import { sql, eq } from "drizzle-orm";
import { GetModelsForBrandQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/cars/options", async (_req, res) => {
  const rows = await db.select().from(carsTable);
  const brandsSet = new Set<string>();
  const fuelSet = new Set<string>();
  const transSet = new Set<string>();
  const ownerSet = new Set<string>();
  const brandModelsMap = new Map<string, Set<string>>();
  const brandCount = new Map<string, number>();
  let total = 0;
  let priceSum = 0;
  for (const r of rows) {
    brandsSet.add(r.brand);
    fuelSet.add(r.fuelType);
    transSet.add(r.transmission);
    ownerSet.add(r.ownerType);
    if (!brandModelsMap.has(r.brand)) brandModelsMap.set(r.brand, new Set());
    brandModelsMap.get(r.brand)!.add(r.model);
    brandCount.set(r.brand, (brandCount.get(r.brand) ?? 0) + 1);
    total += 1;
    priceSum += r.price;
  }
  const mostPopular = [...brandCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
  const brands = [...brandsSet].sort();
  res.json({
    brands,
    fuelTypes: [...fuelSet].sort(),
    transmissions: [...transSet].sort(),
    ownerTypes: ["First Owner", "Second Owner", "Third Owner", "Fourth & Above Owner"].filter((o) => ownerSet.has(o)),
    brandModels: brands.map((b) => ({
      brand: b,
      models: [...(brandModelsMap.get(b) ?? [])].sort(),
    })),
    stats: {
      totalCars: total,
      averagePrice: total ? Math.round(priceSum / total) : 0,
      mostPopularBrand: mostPopular,
    },
  });
});

router.get("/cars/models", async (req, res) => {
  const { brand } = GetModelsForBrandQueryParams.parse(req.query);
  const rows = await db
    .select({ model: carsTable.model })
    .from(carsTable)
    .where(eq(carsTable.brand, brand))
    .groupBy(carsTable.model);
  res.json({ models: rows.map((r) => r.model).sort() });
});

export default router;
