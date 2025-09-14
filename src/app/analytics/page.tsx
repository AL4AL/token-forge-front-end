import Link from 'next/link';
import { ANALYTICS_BASE_URL } from '@/lib/appConfig';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import DailySummaryBar from '@/components/analytics/DailySummaryBar';
import TxsTable from '@/components/analytics/TxsTable';

interface AnalyticsSummary {
  totalTxs: number;
  totalGasUsed: number;
  totalGasCost: number;
}

export default async function Page() {
  const summary: AnalyticsSummary | undefined = await fetch(
    (new URL('api/analytics/summary', ANALYTICS_BASE_URL)).toString(),
    { cache: 'no-store' }
  )
    .then((res) => res.json(), () => undefined);
  return (
    <div className="text-sm p-2">
      <header className="flex flex-row justify-between items-center h-16">
        <div className="flex-1">
          <Link href="/" className="btn btn-ghost text-lg">
            ← Back
          </Link>
        </div>
        <h1 className="flex-1 text-center font-bold hidden sm:inline-block">
          Analytics
        </h1>
        <div className="flex-1 flex justify-end">
          <ConnectButton showBalance={false} accountStatus="avatar" chainStatus="none"/>
        </div>
      </header>

      <main className="mt-4">
        {/* KPI cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 lg:gap-8 mt-4">
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body p-4">
              <h2 className="text-xs text-gray-500">Total Transactions</h2>
              <p className="text-xl font-bold">{summary ? summary.totalTxs : 'Failed to load'}</p>
            </div>
          </div>
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body p-4">
              <h2 className="text-xs text-gray-500">Total Gas Used</h2>
              <p className="text-xl font-bold">
                {summary ? summary.totalGasUsed.toLocaleString() : 'Failed to load'}
              </p>
            </div>
          </div>
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body p-4">
              <h2 className="text-xs text-gray-500">Total Gas Cost</h2>
              <p className="text-xl font-bold">
                {summary ? (summary.totalGasCost / 1e18).toLocaleString(undefined, { maximumFractionDigits: 6 }) + ' ETH' : 'Failed to load'}
              </p>
            </div>
          </div>
        </div>
        <DailySummaryBar ANALYTICS_BASE_URL={ANALYTICS_BASE_URL} />
        <TxsTable ANALYTICS_BASE_URL={ANALYTICS_BASE_URL} />
      </main>
      <footer className="mt-6 text-center text-xs text-gray-500">
        Powered by Intraverse ✨
      </footer>
    </div>
  );
}
