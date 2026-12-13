import { Request, Response, NextFunction } from 'express';
import * as reportService from '../services/reportService';

export const getSalesReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { period, startDate, endDate, serviceId } = req.query;
    const report = await reportService.getSalesReport(
      period as string | undefined,
      startDate as string | undefined,
      endDate as string | undefined,
      serviceId as string | undefined
    );

    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

export const getServiceSummaryReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { period, startDate, endDate } = req.query;
    const data = await reportService.getServiceSummaryReport(
      period as string | undefined,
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
