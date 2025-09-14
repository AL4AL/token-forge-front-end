import { getMethodTitle, formatDate, truncateHash, mapDailyChartData } from '@/lib/analyticsUtils';

describe('analyticsUtils', () => {
  describe('getMethodTitle', () => {
    it('returns Mint for mint method', () => {
      expect(getMethodTitle('mint')).toBe('Mint');
    });
    it('returns Upgrade token for upgradeTokenTo', () => {
      expect(getMethodTitle('upgradeTokenTo')).toBe('Upgrade token');
    });
    it('returns Transfer for unknown methods', () => {
      expect(getMethodTitle('xyz')).toBe('Transfer');
      expect(getMethodTitle(undefined)).toBe('Transfer');
    });
  });

  describe('formatDate', () => {
    it('formats unix timestamp (seconds) to human date', () => {
      // 2024-06-06T12:00:00Z
      expect(formatDate(1717675200, 'UTC')).toMatch('Jun 6, 2024 12:00 PM');
    });
  });

  describe('truncateHash', () => {
    it('truncates hash to first 6 and last 4 chars', () => {
      expect(truncateHash('0xabcdef0123456789')).toBe('0xabcd...6789');
    });
    it('works for short strings', () => {
      expect(truncateHash('12345678')).toBe('123456...5678');
    });
  });

  describe('mapDailyChartData', () => {
    it('maps txCount to count, fills 0 if null', () => {
      const data = [
        { day: '2024-06-01', txCount: 10 },
        { day: '2024-06-02', txCount: null },
      ];
      expect(mapDailyChartData(data)).toEqual([
        { date: '2024-06-01', count: 10 },
        { date: '2024-06-02', count: 0 },
      ]);
    });
  });
});