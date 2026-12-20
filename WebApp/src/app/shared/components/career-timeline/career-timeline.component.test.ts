import '@angular/compiler';
import { expect, it, setSystemTime } from 'bun:test';
import { getAllCompanies } from '../../data/companies';
import { timelineEntries } from './career-timeline.component';

it('counts continuous employment once and keeps independent employers separate', () => {
  setSystemTime(new Date(2026, 11, 20));
  try {
    const entries = timelineEntries(getAllCompanies().reverse());
    expect(entries.map(({ company, range, duration, stages }) => [company.id, range, duration, stages.length])).toEqual(
      [
        ['nri-na', 'Oct 2017 - Current', '9 years 2 months', 3],
        ['west', 'May 2015 - Oct 2017', '2 years 5 months', 0],
        ['bestbuy', 'Aug 2013 - Jul 2015', '1 year 11 months', 0],
      ]
    );
  } finally {
    setSystemTime();
  }
});

it('uses each acquisition stage’s dates and progression with the original company links', () => {
  const [current] = timelineEntries(getAllCompanies());
  expect(current?.stages.map(({ company, position, range }) => [company.experienceRoute, position, range])).toEqual([
    ['/experience/nri-na', 'Senior Software Engineer → Solution Architect', 'Apr 2025 - Current'],
    ['/experience/corebts', 'Software Engineer → Senior Software Engineer', 'Jan 2021 - Apr 2025'],
    ['/experience/skyline', 'Software Engineer', 'Oct 2017 - Jan 2021'],
  ]);
});
