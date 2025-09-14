"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from 'date-fns';

type Tx = {
  hash: string;
  blockNumber: number;
  timestamp: number;
  fromAddress: string;
  toAddress: string;
  method: string;
  gasUsed: number;
  effectiveGasPrice: number;
};

const PAGE_SIZE = 10;
const EXPLORER_BASE_URL = "https://hekla.taikoexplorer.com/tx/";
const RECENT_TSX_KEY = 'recent-txs';

function getMethodTitle(method: string | undefined): string {
  switch (method) {
    case 'mint': return 'Mint';
    case 'upgradeTokenTo': return 'Upgrade token';
    default: return 'Transfer';
  }
}

export default function RecentTransactionsTable({ ANALYTICS_BASE_URL }: { ANALYTICS_BASE_URL: string }) {
  const [offset, setOffset] = useState(0);
  const [allTxs, setAllTxs] = useState<Tx[]>([]);
  const queryClient = useQueryClient();

  const { data, status, error, isFetching } = useQuery({
    queryKey: [RECENT_TSX_KEY, ANALYTICS_BASE_URL, PAGE_SIZE, offset],
    queryFn: async (): Promise<Tx[]> => {
      const requestUrl = new URL('api/analytics/txs', ANALYTICS_BASE_URL);
      requestUrl.searchParams.set('limit', PAGE_SIZE.toString());
      requestUrl.searchParams.set('offset', offset.toString());
      const res = await fetch(requestUrl.toString());
      return await res.json();
    },
    staleTime: 60 * 1000, // Consider data fresh for 1 minutes
  });

  // Handle new data when query succeeds
  if (status === 'success' && data) {
    const currentQueryKey = [RECENT_TSX_KEY, ANALYTICS_BASE_URL, PAGE_SIZE, offset];
    const cachedData = queryClient.getQueryData(currentQueryKey);
    
    // Only update if this is new data
    if (cachedData === data) {
      if (offset === 0) {
        // Initial load
        if (allTxs.length === 0 || allTxs !== data) {
          setAllTxs(data);
        }
      } else {
        // Append mode - check if we need to append
        const shouldAppend = !allTxs.some(tx => data.some(newTx => newTx.hash === tx.hash));
        if (shouldAppend) {
          setAllTxs(prev => prev.concat(data));
        }
      }
    }
  }

  const hasMore = data ? data.length === PAGE_SIZE : true;

  const loadMore = () => {
    setOffset(prev => prev + PAGE_SIZE);
  };

  const formatDate = (timestamp: number): string => {
    return format(new Date(timestamp * 1000), 'MMM d, yyyy h:mm a');
  };

  const truncateHash = (hash: string) => {
    return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold text-gray-100 mb-4">Recent Transactions</h2>
      <div className="overflow-x-auto">
        <table className="table table-zebra w-full text-gray-200">
          <thead>
            <tr className="bg-gray-800 text-gray-300">
              <th>Hash</th>
              <th>Method</th>
              <th>Date</th>
              <th>Gas Used</th>
            </tr>
          </thead>
          <tbody>
            {allTxs.map((tx) => (
              <tr key={tx.hash} className="hover:bg-gray-700/50">
                <td>
                  <a
                    href={`${EXPLORER_BASE_URL}${tx.hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link link-primary hover:link-accent font-mono"
                    title={tx.hash}
                  >
                    {truncateHash(tx.hash)}
                  </a>
                </td>
                <td>
                  <span className="badge badge-outline badge-sm">
                    {getMethodTitle(tx.method)}
                  </span>
                </td>
                <td className="text-gray-300 min-w-[120px]">
                  {formatDate(tx.timestamp)}
                </td>
                <td className="font-mono text-gray-300">
                  {tx.gasUsed.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {status === 'pending' && allTxs.length === 0 && (
        <div className="text-center py-8 text-gray-400">
          <span className="loading loading-spinner loading-lg"></span>
          <p className="mt-2">Loading transactions...</p>
        </div>
      )}

      {status === 'error' && (
        <div className="text-center py-8 text-red-400">
          Error: {error?.message || 'Failed to load transactions'}
        </div>
      )}

      {allTxs.length === 0 && status === 'success' && (
        <div className="text-center py-8 text-gray-400">
          No transactions found
        </div>
      )}

      {hasMore && allTxs.length > 0 && (
        <div className="mt-4 flex justify-center">
          <button
            onClick={loadMore}
            disabled={isFetching}
            className="btn btn-outline btn-primary rounded-sm shadow-sm"
          >
            {isFetching ? (
              <>
                <span className="loading loading-spinner loading-sm"></span>
                Loading more...
              </>
            ) : (
              "Show More"
            )}
          </button>
        </div>
      )}

      {isFetching && allTxs.length > 0 && (
        <div className="text-center mt-2 text-gray-400 text-sm">
          Background updating...
        </div>
      )}
    </div>
  );
}