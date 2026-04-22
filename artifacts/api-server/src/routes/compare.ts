import { Router, type IRouter } from "express";
import { CompareCarsBody } from "@workspace/api-zod";
import { db, carsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { predictPrice } from "../lib/predictor";

const router: IRouter = Router();

async function buildCompared(input: {
  brand: string;
  model: string;
  year: number;
  kmsDriven?: number;
  fuelType?: string;
  transmission?: string;
  ownerType?: string;
}) {
  const matches = await db
    .select()
    .from(carsTable)
    .where(and(eq(carsTable.brand, input.brand), eq(carsTable.model, input.model)));
  const sample = matches[0];
  const fuelType = input.fuelType ?? sample?.fuelType ?? "Petrol";
  const transmission = input.transmission ?? sample?.transmission ?? "Manual";
  const ownerType = input.ownerType ?? "First Owner";
  const kmsDriven = input.kmsDriven ?? 40000;
  const mileageKmpl = sample?.mileageKmpl ?? 18;
  const resaleScore = sample
    ? matches.reduce((s, c) => s + c.resaleScore, 0) / matches.length
    : 60;
  const pred = await predictPrice({
    brand: input.brand,
    model: input.model,
    year: input.year,
    kmsDriven,
    fuelType,
    transmission,
    ownerType,
  });

  const resaleLabel =
    resaleScore >= 80 ? "Excellent" : resaleScore >= 65 ? "Good" : resaleScore >= 50 ? "Average" : "Below Average";

  return {
    brand: input.brand,
    model: input.model,
    year: input.year,
    estimatedPrice: pred.estimatedPrice,
    mileageKmpl,
    resaleScore: Math.round(resaleScore),
    resaleLabel,
    fuelType,
    transmission,
    depreciationPerYear: pred.depreciationPerYear,
  };
}

router.post("/compare", async (req, res) => {
  const body = CompareCarsBody.parse(req.body);
  const car1 = await buildCompared(body.car1);
  const car2 = await buildCompared(body.car2);

  const score = (c: typeof car1) => c.resaleScore * 0.4 + c.mileageKmpl * 1.5 - c.depreciationPerYear / 5000;
  const s1 = score(car1);
  const s2 = score(car2);
  let winner: "car1" | "car2" | "tie";
  let summary: string;
  if (Math.abs(s1 - s2) < 1) {
    winner = "tie";
    summary = "Both cars are closely matched on value, mileage and resale.";
  } else if (s1 > s2) {
    winner = "car1";
    summary = `${car1.brand} ${car1.model} edges ahead with stronger resale and value.`;
  } else {
    winner = "car2";
    summary = `${car2.brand} ${car2.model} edges ahead with stronger resale and value.`;
  }
  res.json({ car1, car2, winner, summary });
});

export default router;
