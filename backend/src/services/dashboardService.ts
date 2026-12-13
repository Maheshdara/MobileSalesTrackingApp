import { Sale } from '../models/Sale';
import {
  getEndOfDayUTC,
  getStartOfDayUTC,
  resolveDateRange,
} from '../utils/dateUtils';

const roundTwo = (val: number): number => Math.round(val * 100) / 100;

export const getDashboardSummary = async (
  range?: string,
  startDate?: string,
  endDate?: string
) => {
  const now = new Date();
  const todayStart = getStartOfDayUTC(now);
  const todayEnd = getEndOfDayUTC(now);

  const dayOfWeek = now.getUTCDay();
  const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const weekStart = new Date(todayStart);
  weekStart.setUTCDate(weekStart.getUTCDate() - diffToMonday);

  const monthStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0)
  );

  const resolved = resolveDateRange(range, startDate, endDate);
  const filteredMatch =
    resolved.start || resolved.end
      ? {
          saleDate: {
            ...(resolved.start ? { $gte: resolved.start } : {}),
            ...(resolved.end ? { $lte: resolved.end } : {}),
          },
        }
      : {};

  const groupStage = {
    $group: {
      _id: null,
      amount: { $sum: '$amount' },
      profit: { $sum: { $ifNull: ['$profitAmount', 0] } },
      count: { $sum: 1 },
    },
  };

  const [agg] = await Sale.aggregate([
    {
      $facet: {
        today: [
          { $match: { saleDate: { $gte: todayStart, $lte: todayEnd } } },
          groupStage,
        ],
        week: [
          { $match: { saleDate: { $gte: weekStart, $lte: todayEnd } } },
          groupStage,
        ],
        month: [
          { $match: { saleDate: { $gte: monthStart, $lte: todayEnd } } },
          groupStage,
        ],
        overall: [{ $match: filteredMatch }, groupStage],
        allEntries: [groupStage],
      },
    },
  ]);

  return {
    todaySales: roundTwo(agg.today[0]?.amount ?? 0),
    todayProfit: roundTwo(agg.today[0]?.profit ?? 0),
    todayCount: agg.today[0]?.count ?? 0,
    weekSales: roundTwo(agg.week[0]?.amount ?? 0),
    weekProfit: roundTwo(agg.week[0]?.profit ?? 0),
    weekCount: agg.week[0]?.count ?? 0,
    monthSales: roundTwo(agg.month[0]?.amount ?? 0),
    monthProfit: roundTwo(agg.month[0]?.profit ?? 0),
    monthCount: agg.month[0]?.count ?? 0,
    totalSalesEntries: agg.allEntries[0]?.count ?? 0,
    totalRevenueAllTime: roundTwo(agg.allEntries[0]?.amount ?? 0),
    totalProfitAllTime: roundTwo(agg.allEntries[0]?.profit ?? 0),
    filteredRevenue: roundTwo(agg.overall[0]?.amount ?? 0),
    filteredProfit: roundTwo(agg.overall[0]?.profit ?? 0),
    filteredCount: agg.overall[0]?.count ?? 0,
  };
};

export const getSalesTrend = async (
  granularity: 'daily' | 'weekly' | 'monthly' = 'daily',
  range?: string,
  startDate?: string,
  endDate?: string
) => {
  const resolved = resolveDateRange(range, startDate, endDate);
  const matchStage: Record<string, unknown> = {};

  if (resolved.start || resolved.end) {
    matchStage.saleDate = {
      ...(resolved.start ? { $gte: resolved.start } : {}),
      ...(resolved.end ? { $lte: resolved.end } : {}),
    };
  }

  let dateFormat = '%Y-%m-%d';
  if (granularity === 'weekly') {
    dateFormat = '%Y-W%V';
  } else if (granularity === 'monthly') {
    dateFormat = '%Y-%m';
  }

  const trend = await Sale.aggregate([
    ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
    {
      $group: {
        _id: {
          $dateToString: {
            format: dateFormat,
            date: '$saleDate',
          },
        },
        revenue: { $sum: '$amount' },
        profit: { $sum: { $ifNull: ['$profitAmount', 0] } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        label: '$_id',
        revenue: { $round: ['$revenue', 2] },
        profit: { $round: ['$profit', 2] },
        count: 1,
      },
    },
  ]);

  return trend;
};

export const getServiceRevenue = async (
  range?: string,
  startDate?: string,
  endDate?: string
) => {
  const resolved = resolveDateRange(range, startDate, endDate);
  const matchStage: Record<string, unknown> = {};

  if (resolved.start || resolved.end) {
    matchStage.saleDate = {
      ...(resolved.start ? { $gte: resolved.start } : {}),
      ...(resolved.end ? { $lte: resolved.end } : {}),
    };
  }

  const data = await Sale.aggregate([
    ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
    {
      $group: {
        _id: '$serviceName',
        revenue: { $sum: '$amount' },
        profit: { $sum: { $ifNull: ['$profitAmount', 0] } },
        count: { $sum: 1 },
      },
    },
    { $sort: { revenue: -1 } },
    {
      $project: {
        _id: 0,
        serviceName: '$_id',
        revenue: { $round: ['$revenue', 2] },
        profit: { $round: ['$profit', 2] },
        count: 1,
      },
    },
  ]);

  return data;
};
