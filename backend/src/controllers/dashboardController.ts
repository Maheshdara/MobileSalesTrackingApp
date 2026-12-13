import { Request, Response, NextFunction } from 'express';
import * as dashboardService from '../services/dashboardService';

export const getSummary = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { range, startDate, endDate } = req.query;
    const summary = await dashboardService.getDashboardSummary(
      range as string | undefined,
      startDate as string | undefined,
      endDate as string | undefined
    );

    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};

export const getSalesTrend = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { granularity, range, startDate, endDate } = req.query;
    const validGranularity =
      granularity === 'weekly' || granularity === 'monthly'
        ? granularity
        : 'daily';

    const trend = await dashboardService.getSalesTrend(
      validGranularity,
      range as string | undefined,
      startDate as string | undefined,
      endDate as string | undefined
    );

    res.json({
      success: true,
      data: trend,
    });
  } catch (error) {
    next(error);
  }
};

export const getServiceRevenue = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { range, startDate, endDate } = req.query;
    const data = await dashboardService.getServiceRevenue(
      range as string | undefined,
      startDate as string | undefined,
      endDate as string | undefined
    );

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};
