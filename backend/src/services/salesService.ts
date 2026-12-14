import mongoose, { FilterQuery } from 'mongoose';
import { Sale, ISale } from '../models/Sale';
import { Service } from '../models/Service';
import { AppError } from '../middleware/errorMiddleware';
import { getEndOfDayUTC, getStartOfDayUTC, parseSaleDate } from '../utils/dateUtils';

export interface CreateSaleInput {
  serviceId: string;
  amount: number;
  profitPercentage?: number;
  profitAmount?: number;
  saleDate: string;
  customerName?: string;
  customerPhone?: string;
  remarks?: string;
  paymentDetails?: string;
}

export interface UpdateSaleInput {
  serviceId?: string;
  amount: number;
  profitPercentage?: number;
  profitAmount?: number;
  saleDate: string;
  customerName?: string;
  customerPhone?: string;
  remarks?: string;
  paymentDetails?: string;
}

export interface SalesFilterQuery {
  search?: string;
  serviceId?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: 'saleDate' | 'amount' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

const calculateProfitAmount = (amount: number, profitPercentage: number): number => {
  return Math.round(((amount * profitPercentage) / 100) * 100) / 100;
};

export const createSale = async (input: CreateSaleInput): Promise<ISale> => {
  const service = await Service.findById(input.serviceId);
  if (!service) {
    throw new AppError('Selected service not found', 404);
  }
  if (!service.isActive) {
    throw new AppError('Selected service is inactive and cannot be used for new sales', 400);
  }

  const profitPercentage =
    typeof input.profitPercentage === 'number'
      ? input.profitPercentage
      : service.defaultProfitPercentage ?? 0;

  const profitAmount =
    typeof input.profitAmount === 'number'
      ? Math.round(input.profitAmount * 100) / 100
      : calculateProfitAmount(input.amount, profitPercentage);

  const sale = await Sale.create({
    serviceId: service._id,
    serviceName: service.name,
    defaultPrice: service.defaultPrice,
    defaultProfitPercentage: service.defaultProfitPercentage ?? 0,
    amount: input.amount,
    profitPercentage,
    profitAmount,
    customerName: input.customerName || '',
    customerPhone: input.customerPhone || '',
    remarks: input.remarks || '',
    paymentDetails: input.paymentDetails || '',
    saleDate: parseSaleDate(input.saleDate),
  });

  return sale;
};

export const getSalesList = async (query: SalesFilterQuery) => {
  const filter: FilterQuery<ISale> = {};

  if (query.search && query.search.trim()) {
    const escaped = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { customerName: { $regex: escaped, $options: 'i' } },
      { serviceName: { $regex: escaped, $options: 'i' } },
      { remarks: { $regex: escaped, $options: 'i' } },
    ];
  }

  if (query.serviceId && mongoose.Types.ObjectId.isValid(query.serviceId)) {
    filter.serviceId = new mongoose.Types.ObjectId(query.serviceId);
  }

  if (query.startDate || query.endDate) {
    filter.saleDate = {};
    if (query.startDate) {
      filter.saleDate.$gte = getStartOfDayUTC(new Date(query.startDate));
    }
    if (query.endDate) {
      filter.saleDate.$lte = getEndOfDayUTC(new Date(query.endDate));
    }
  }

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const sortField =
    query.sortBy === 'amount'
      ? 'amount'
      : query.sortBy === 'createdAt'
      ? 'createdAt'
      : 'saleDate';
  const sortDirection = query.sortOrder === 'asc' ? 1 : -1;

  const [sales, totalCount, revenueAgg] = await Promise.all([
    Sale.find(filter)
      .sort({ [sortField]: sortDirection, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Sale.countDocuments(filter),
    Sale.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$amount' },
          totalProfit: { $sum: { $ifNull: ['$profitAmount', 0] } },
        },
      },
    ]),
  ]);

  const totalRevenue = revenueAgg[0]?.totalRevenue ?? 0;
  const totalProfit = Math.round((revenueAgg[0]?.totalProfit ?? 0) * 100) / 100;

  return {
    sales,
    pagination: {
      total: totalCount,
      page,
      limit,
      totalPages: Math.ceil(totalCount / limit) || 1,
    },
    totalRevenue,
    totalProfit,
  };
};

export const getSaleById = async (id: string): Promise<ISale> => {
  const sale = await Sale.findById(id);
  if (!sale) {
    throw new AppError('Sales entry not found', 404);
  }
  return sale;
};

export const updateSale = async (
  id: string,
  input: UpdateSaleInput
): Promise<ISale> => {
  const existing = await Sale.findById(id);
  if (!existing) {
    throw new AppError('Sales entry not found', 404);
  }

  if (input.serviceId && input.serviceId !== existing.serviceId.toString()) {
    const service = await Service.findById(input.serviceId);
    if (!service) {
      throw new AppError('Selected service not found', 404);
    }
    existing.serviceId = service._id as mongoose.Types.ObjectId;
    existing.serviceName = service.name;
    existing.defaultPrice = service.defaultPrice;
    existing.defaultProfitPercentage = service.defaultProfitPercentage ?? 0;
  }

  const nextProfitPercentage =
    typeof input.profitPercentage === 'number'
      ? input.profitPercentage
      : existing.profitPercentage ?? existing.defaultProfitPercentage ?? 0;

  const nextProfitAmount =
    typeof input.profitAmount === 'number'
      ? Math.round(input.profitAmount * 100) / 100
      : calculateProfitAmount(input.amount, nextProfitPercentage);

  existing.amount = input.amount;
  existing.profitPercentage = nextProfitPercentage;
  existing.profitAmount = nextProfitAmount;
  existing.saleDate = parseSaleDate(input.saleDate);
  existing.customerName = input.customerName ?? '';
  existing.customerPhone = input.customerPhone ?? existing.customerPhone ?? '';
  existing.remarks = input.remarks ?? '';
  existing.paymentDetails = input.paymentDetails ?? existing.paymentDetails ?? '';

  await existing.save();
  return existing;
};

export const deleteSale = async (id: string): Promise<void> => {
  const deleted = await Sale.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError('Sales entry not found', 404);
  }
};

export const bulkDeleteSales = async (
  ids: string[]
): Promise<{ deletedCount: number }> => {
  const validObjectIds = ids
    .filter((id) => mongoose.Types.ObjectId.isValid(id))
    .map((id) => new mongoose.Types.ObjectId(id));

  if (validObjectIds.length === 0) {
    throw new AppError('No valid sales IDs provided', 400);
  }

  const result = await Sale.deleteMany({ _id: { $in: validObjectIds } });
  return { deletedCount: result.deletedCount ?? 0 };
};
