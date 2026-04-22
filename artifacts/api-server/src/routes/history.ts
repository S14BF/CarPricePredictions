import { Router, type IRouter } from "express";
import { db, searchHistoryTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ListHistoryQueryParams,
  ClearHistoryQueryParams,
  DeleteHistoryItemParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/history", async (req, res) => {
  const { deviceId } = ListHistoryQueryParams.parse(req.query);
  const rows = await db
    .select()
    .from(searchHistoryTable)
    .where(eq(searchHistoryTable.deviceId, deviceId))
    .orderBy(desc(searchHistoryTable.createdAt));
  res.json({ items: rows });
});

router.delete("/history", async (req, res) => {
  const { deviceId } = ClearHistoryQueryParams.parse(req.query);
  await db.delete(searchHistoryTable).where(eq(searchHistoryTable.deviceId, deviceId));
  res.json({ ok: true });
});

router.delete("/history/:id", async (req, res) => {
  const { id } = DeleteHistoryItemParams.parse(req.params);
  await db.delete(searchHistoryTable).where(eq(searchHistoryTable.id, id));
  res.json({ ok: true });
});

export default router;
