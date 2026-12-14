import { Request, Response, NextFunction } from 'express';
import * as salesService from '../services/salesService';

export const createSale = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const sale = await salesService.createSale(req.body);
    res.status(201).json({
      success: true,
      message: 'Sales entry created successfully',
      data: sale,
    });
  } catch (error) {
    next(error);
  }
};

export const getSales = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await salesService.getSalesList({
      search: req.query.search as string | undefined,
      serviceId: req.query.serviceId as string | undefined,
      startDate: req.query.startDate as string | undefined,
      endDate: req.query.endDate as string | undefined,
      sortBy: req.query.sortBy as 'saleDate' | 'amount' | 'createdAt' | undefined,
      sortOrder: req.query.sortOrder as 'asc' | 'desc' | undefined,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 10,
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getSaleById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const sale = await salesService.getSaleById(String(req.params.id));
    res.json({
      success: true,
      data: sale,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSale = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const sale = await salesService.updateSale(String(req.params.id), req.body);
    res.json({
      success: true,
      message: 'Sales entry updated successfully',
      data: sale,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteSale = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await salesService.deleteSale(String(req.params.id));
    res.json({
      success: true,
      message: 'Sales entry deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const bulkDeleteSales = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { ids } = req.body as { ids: string[] };
    const result = await salesService.bulkDeleteSales(ids);
    res.json({
      success: true,
      message: `${result.deletedCount} sales ${
        result.deletedCount === 1 ? 'entry' : 'entries'
      } deleted successfully`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
