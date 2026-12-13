'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ServiceRevenuePoint } from '@/types';
import { formatCurrency } from '@/utils/format';

interface ServiceRevenueChartProps {
  data: ServiceRevenuePoint[];
  currency: string;
  loading?: boolean;
}

export function ServiceRevenueChart({
  data,
  currency,
  loading,
}: ServiceRevenueChartProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-900">
          Service-wise Sales & Profit
        </h2>
        <p className="text-xs text-slate-500">
          Sales revenue vs. profit breakdown by service
        </p>
      </div>

      <div className="h-72 w-full">
        {loading ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            Loading service breakdown...
          </div>
        ) : data.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-slate-200 text-sm text-slate-400">
            No service revenue data for this period.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 16, left: 0, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="serviceName"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                interval={0}
                angle={data.length > 4 ? -15 : 0}
                textAnchor={data.length > 4 ? 'end' : 'middle'}
                height={data.length > 4 ? 50 : 30}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatCurrency(Number(v), currency)}
                width={80}
              />
              <Tooltip
                formatter={(value, name) => [
                  formatCurrency(Number(value ?? 0), currency),
                  name === 'profit' ? 'Profit' : 'Sales Revenue',
                ]}
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  fontSize: '13px',
                }}
              />
              <Legend
                formatter={(value) =>
                  value === 'profit' ? 'Profit' : 'Sales Revenue'
                }
              />
              <Bar
                dataKey="revenue"
                fill="#4f46e5"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
              <Bar
                dataKey="profit"
                fill="#10b981"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
