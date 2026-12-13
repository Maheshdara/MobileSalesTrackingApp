import { Sale } from '../models/Sale';
import { resolveDateRange } from '../utils/dateUtils';

export const getSalesReport = async (
  period?: string,
  startDate?: string,
  endDate?: string,
  serviceId?: string
) => {
  const resolved = resolveDateRange(period, startDate, endDate);
  const match: Record<string, unknown> = {};

  if (resolved.start || resolved.end) {
    match.saleDate = {
      ...(resolved.start ? { $gte: resolved.start } : {}),
      ...(resolved.end ? { $lte: resolved.end } : {}),
    };
  }

  if (serviceId) {
    match.serviceId = serviceId;
  }

  const [sales, summaryAgg] = await Promise.all([
    Sale.find(match).sort({ saleDate: -1, createdAt: -1 }).lean(),
    Sale.aggregate([
      ...(Object.keys(match).length > 0 ? [{ $match: match }] : []),
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$amount' },
          totalProfit: { $sum: { $ifNull: ['$profitAmount', 0] } },
          totalTransactions: { $sum: 1 },
          averageSale: { $avg: '$amount' },
          averageProfit: { $avg: { $ifNull: ['$profitAmount', 0] } },
        },
      },
    ]),
  ]);

  const totalRevenue = Math.round((summaryAgg[0]?.totalRevenue ?? 0) * 100) / 100;
  const totalProfit = Math.round((summaryAgg[0]?.totalProfit ?? 0) * 100) / 100;
  const profitMargin =
    totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 10000) / 100 : 0;

  return {
    sales,
    summary: {
      totalRevenue,
      totalProfit,
      profitMargin,
      totalTransactions: summaryAgg[0]?.totalTransactions ?? 0,
      averageSale: Math.round((summaryAgg[0]?.averageSale ?? 0) * 100) / 100,
      averageProfit: Math.round((summaryAgg[0]?.averageProfit ?? 0) * 100) / 100,
    },
  };
};

export const getServiceSummaryReport = async (
  period?: string,
  startDate?: string,
  endDate?: string
) => {
  const resolved = resolveDateRange(period, startDate, endDate);
  const match: Record<string, unknown> = {};

  if (resolved.start || resolved.end) {
    match.saleDate = {
      ...(resolved.start ? { $gte: resolved.start } : {}),
      ...(resolved.end ? { $lte: resolved.end } : {}),
    };
  }

  const summary = await Sale.aggregate([
    ...(Object.keys(match).length > 0 ? [{ $match: match }] : []),
    {
      $group: {
        _id: '$serviceName',
        totalRevenue: { $sum: '$amount' },
        totalProfit: { $sum: { $ifNull: ['$profitAmount', 0] } },
        transactions: { $sum: 1 },
        averageAmount: { $avg: '$amount' },
        avgProfitPercentage: { $avg: { $ifNull: ['$profitPercentage', 0] } },
      },
    },
    { $sort: { totalRevenue: -1 } },
    {
      $project: {
        _id: 0,
        serviceName: '$_id',
        totalRevenue: { $round: ['$totalRevenue', 2] },
        totalProfit: { $round: ['$totalProfit', 2] },
        transactions: 1,
        averageAmount: { $round: ['$averageAmount', 2] },
        avgProfitPercentage: { $round: ['$avgProfitPercentage', 2] },
      },
    },
  ]);

  return summary;
};
