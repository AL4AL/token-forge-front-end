import { format } from 'date-fns';
import { tz } from '@date-fns/tz';

export function getMethodTitle(method: string | undefined): string {
  switch (method) {
    case 'mint': return 'Mint';
    case 'upgradeTokenTo': return 'Upgrade token';
    default: return 'Transfer';
  }
}

export function formatDate(timestamp: number, timezone?: string | undefined): string {
  return format(new Date(timestamp * 1000), 'MMM d, yyyy h:mm a', timezone ? {in: tz('UTC')} : undefined);
}

export function truncateHash(hash: string): string {
  return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
}

export function mapDailyChartData(data: { day: string; txCount: number | null }[]) {
  return data.map((d) => ({
    date: d.day,
    count: d.txCount ?? 0,
  }));
}