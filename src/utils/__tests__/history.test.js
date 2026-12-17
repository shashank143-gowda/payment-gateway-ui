import { describe, expect, it } from 'vitest';
import {
  dailyTotals,
  dateGroupLabel,
  groupByDate,
  matchesSearch,
  periodStarts,
  summarizeByPeriod,
  upsertTransaction,
} from '../history.js';
import { csvCell, csvFileName, toCsv } from '../exportCsv.js';
import { escapeHtml, receiptHtml } from '../receipt.js';

// Thursday 17 Dec 2026, 3 pm local time. The week starts on Monday 14 Dec.
const NOW = new Date(2026, 11, 17, 15, 0);
const at = (month, day, hour = 10) => new Date(2026, month, day, hour).toISOString();
const txn = (id, createdAt, status = 'success', amount = 100, currency = 'INR') => ({
  id,
  createdAt,
  timestamp: createdAt,
  status,
  amount,
  currency,
});

describe('upsertTransaction', () => {
  it('replaces a retried transaction instead of adding a duplicate', () => {
    const list = [txn('a', at(11, 17), 'failed'), txn('b', at(11, 16))];
    const result = upsertTransaction(list, txn('a', at(11, 17), 'success'));
    expect(result.map((t) => t.id)).toEqual(['a', 'b']);
    expect(result[0].status).toBe('success');
    expect(list[0].status).toBe('failed'); // original list not changed
  });
});

describe('periodStarts', () => {
  it('finds the start of today, this week (Monday) and this month', () => {
    const { day, week, month } = periodStarts(NOW);
    expect(day).toEqual(new Date(2026, 11, 17));
    expect(week).toEqual(new Date(2026, 11, 14));
    expect(month).toEqual(new Date(2026, 11, 1));
  });

  it('treats Sunday as the end of the week', () => {
    expect(periodStarts(new Date(2026, 11, 20, 12)).week).toEqual(new Date(2026, 11, 14));
  });
});

describe('summarizeByPeriod', () => {
  const list = [
    txn('1', at(11, 17, 9), 'success', 100),
    txn('2', at(11, 17, 11), 'failed', 50),
    txn('3', at(11, 15), 'success', 20, 'USD'),
    txn('4', at(11, 13), 'success', 200), // Sunday last week
    txn('5', at(10, 30), 'success', 999), // last month
  ];

  it('counts every transaction but only adds successful amounts, per currency', () => {
    const { day, week, month } = summarizeByPeriod(list, NOW);
    expect(day).toEqual({ count: 2, successCount: 1, totals: { INR: 100 } });
    expect(week).toEqual({ count: 3, successCount: 2, totals: { INR: 100, USD: 20 } });
    expect(month).toEqual({ count: 4, successCount: 3, totals: { INR: 300, USD: 20 } });
  });
});

describe('dailyTotals', () => {
  it('returns 7 days, oldest first, today last', () => {
    const days = dailyTotals([txn('1', at(11, 17)), txn('2', at(11, 11)), txn('3', at(11, 10))], 7, NOW);
    expect(days).toHaveLength(7);
    expect(days[0].date).toEqual(new Date(2026, 11, 11));
    expect(days[6].date).toEqual(new Date(2026, 11, 17));
    expect(days.map((d) => d.count)).toEqual([1, 0, 0, 0, 0, 0, 1]); // 10 Dec is too old
  });
});

describe('date groups', () => {
  it('labels each date', () => {
    expect(dateGroupLabel(at(11, 17), NOW)).toBe('Today');
    expect(dateGroupLabel(at(11, 16), NOW)).toBe('Yesterday');
    expect(dateGroupLabel(at(11, 14), NOW)).toBe('Earlier this week');
    expect(dateGroupLabel(at(11, 3), NOW)).toBe('Earlier this month');
    expect(dateGroupLabel(at(10, 20), NOW)).toMatch(/2026/);
  });

  it('keeps transactions in order under their group', () => {
    const groups = groupByDate([txn('a', at(11, 17)), txn('b', at(11, 17, 8)), txn('c', at(11, 16))], NOW);
    expect(groups.map((g) => [g.label, g.items.map((t) => t.id)])).toEqual([
      ['Today', ['a', 'b']],
      ['Yesterday', ['c']],
    ]);
  });
});

describe('matchesSearch', () => {
  const t = { id: '9f3a12bc-1111', reference: 'REF77', cardLast4: '4242', amount: '1250.5' };

  it('matches ID, reference, last 4 and amount in different formats', () => {
    for (const q of ['', '9F3A', 'ref77', '4242', '1250', '1,250.50', '₹1,250.5']) {
      expect(matchesSearch(t, q)).toBe(true);
    }
  });

  it('does not match unrelated text', () => {
    expect(matchesSearch(t, '999')).toBe(false);
    expect(matchesSearch(t, 'abc')).toBe(false);
  });
});

describe('CSV export', () => {
  it('quotes commas and quotes, and blocks formulas', () => {
    expect(csvCell('plain')).toBe('plain');
    expect(csvCell('a, "b"')).toBe('"a, ""b"""');
    expect(csvCell('=SUM(A1)')).toBe("'=SUM(A1)");
    expect(csvCell('-12.5')).toBe('-12.5'); // a real negative number stays a number
    expect(csvCell(null)).toBe('');
  });

  it('writes a header row and one row per transaction', () => {
    const lines = toCsv([{ ...txn('abc', at(11, 17), 'failed', '1250.5'), attempts: 2 }]).split('\r\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(/^Transaction ID,Started,/);
    expect(lines[1]).toContain('abc');
    expect(lines[1]).toContain('1250.50,INR,Failed,2');
  });

  it('names the file after the date', () => {
    expect(csvFileName(new Date(2026, 0, 5))).toBe('transactions-2026-01-05.csv');
  });
});

describe('receipt', () => {
  it('escapes HTML so stored text cannot inject markup', () => {
    expect(escapeHtml('<b>"x" & \'y\'</b>')).toBe('&lt;b&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/b&gt;');
  });

  it('shows the amount, ID and reference', () => {
    const html = receiptHtml({
      ...txn('abc-123', at(11, 17)),
      amount: 1250.5,
      reference: 'REF123',
      cardType: 'visa',
      cardLast4: '4242',
      attempts: 1,
    });
    expect(html).toContain('₹1,250.50');
    expect(html).toContain('abc-123');
    expect(html).toContain('REF123');
    expect(html).toContain('Visa ···· 4242');
  });
});
