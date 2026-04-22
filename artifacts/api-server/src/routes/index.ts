import { Router, type IRouter } from "express";
import healthRouter from "./health";
import carsRouter from "./cars";
import predictRouter from "./predict";
import compareRouter from "./compare";
import marketRouter from "./market";
import historyRouter from "./history";

const router: IRouter = Router();

router.use(healthRouter);
router.use(carsRouter);
router.use(predictRouter);
router.use(compareRouter);
router.use(marketRouter);
router.use(historyRouter);

export default router;
