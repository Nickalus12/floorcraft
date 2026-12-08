import { Router } from "express";

export const dashboard = Router();

dashboard.get("/dashboard/summary", async (_req, res) => {
  res.json({ openOrders: 0, lateShipments: 0, revenueThisMonth: 0 });
});
