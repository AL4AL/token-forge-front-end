'use client';

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import React from 'react';
import { useQuery } from 'wagmi/query';
import { format } from 'date-fns';
import { tz } from "@date-fns/tz";

type DailyRow = {
  day: string; // date string (YYYY-MM-DD)
  txCount: number | null;
  gasUsed: number | null;
};

export default function DailySummaryBar({ ANALYTICS_BASE_URL }: { ANALYTICS_BASE_URL: string }) {
  const dailyQuery = useQuery({
    queryKey: ['analytics', 'daily'],
    queryFn: async (): Promise<DailyRow[]> => {
      const from_date = new Date();
      const to_date = new Date();
      from_date.setDate(from_date.getDate() - 30);
      const url = new URL('/api/analytics/daily', ANALYTICS_BASE_URL);
      url.searchParams.set('from', format(from_date, 'yyyy-MM-dd', { in: tz('UTC') }));
      url.searchParams.set('to', format(to_date, 'yyyy-MM-dd', { in: tz('UTC') }));
      // TODO: Validate runtime structure using Zod
      return fetch(url.toString()).then((response) => response.json());
    },
    retry: 10,
  });
  return (<>
    <div className="mt-4 card bg-base-100 shadow-sm p-4">
      <h3 className="text-sm font-medium mb-2">Daily Transactions</h3>
      <div style={{ width: '100%', height: 220 }}>
        {dailyQuery.isLoading ? (
          <div className="w-full h-full flex items-center justify-center text-sm text-gray-500">Loading chart…</div>
        ) : (dailyQuery.isError || !Array.isArray(dailyQuery.data)) ? (
          <div className="w-full h-full flex items-center justify-center text-sm text-red-500">Failed to load</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={dailyQuery.data?.map((d) => ({
                date: d.day,
                count: d.txCount ?? 0,
              })) ?? []}
            >
              <XAxis dataKey="date" stroke="#8884d8" />
              <YAxis width={40} />
              <Tooltip />
              <Line type="monotone" dataKey="count" fill="#8884d8" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  </>);
}