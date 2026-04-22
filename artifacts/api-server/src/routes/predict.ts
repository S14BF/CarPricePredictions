import { Router, type IRouter } from "express";
import { db, searchHistoryTable } from "@workspace/db";
import { PredictPriceBody } from "@workspace/api-zod";
import { predictPrice, findSimilarCars } from "../lib/predictor";

const router: IRouter = Router();

router.post("/predict", async (req, res) => {
  const body = PredictPriceBody.parse(req.body);
  const result = await predictPrice(body);
  const similarCars = await findSimilarCars(body.brand, body.model, result.estimatedPrice, 6);

  if (body.deviceId) {
    await db.insert(searchHistoryTable).values({
      deviceId: body.deviceId,
      brand: body.brand,
      model: body.model,
      year: body.year,
      kmsDriven: body.kmsDriven,
      fuelType: body.fuelType,
      transmission: body.transmission,
      ownerType: body.ownerType,
      predictedPrice: result.estimatedPrice,
    });
  }

  res.json({ ...result, similarCars });
});

export default router;
