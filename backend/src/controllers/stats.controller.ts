import type { Request, Response, NextFunction } from "express";
import * as StatsService from "../services/stats.service";

export async function getStats(_req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await StatsService.getChainStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
}
