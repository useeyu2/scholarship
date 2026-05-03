import { Request, Response } from "express";

export const getHealth = (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    service: "scholarship-opportunity-backend",
    timestamp: new Date().toISOString(),
  });
};
