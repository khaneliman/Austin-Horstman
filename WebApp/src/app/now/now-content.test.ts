import { describe, expect, it } from 'bun:test';
import { buildRecentShipped, NOW_EXPLORING_ITEMS, NOW_FOCUS_ITEMS } from './now-content';
import { orbitDate } from './orbit-data';

describe('now-content', () => {
  it('derives recent shipped items synced with the merges snapshot', () => {
    const shipped = buildRecentShipped();
    expect(shipped.length).toBe(7);
    expect(shipped[0]?.repo).toBe('khaneliman/Austin-Horstman');
    // At least one derived contribution should be from the same month as the snapshot
    const snapshotMonth = orbitDate.slice(0, 7);
    expect(shipped.slice(1).some((item) => item.date.startsWith(snapshotMonth))).toBe(true);
    // Distinct repositories across the list
    expect(new Set(shipped.map((item) => item.repo)).size).toBe(shipped.length);
  });

  it('exports non-empty focus and exploring lists', () => {
    expect(NOW_FOCUS_ITEMS.length).toBeGreaterThan(0);
    expect(NOW_EXPLORING_ITEMS.length).toBeGreaterThan(0);
  });
});
