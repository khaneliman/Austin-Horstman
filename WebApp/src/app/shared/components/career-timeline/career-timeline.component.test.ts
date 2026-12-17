import '@angular/compiler';
import { expect, it } from 'bun:test';
import { getAllCompanies } from '../../data/companies';
import { timelineEntries } from './career-timeline.component';

it('lists employers newest first without counting predecessor tenure twice', () => {
  const companies = getAllCompanies().reverse();
  expect(timelineEntries(companies).map(({ company, range }) => [company.id, range])).toEqual([
    ['nri-na', 'Apr 2025 - Current'],
    ['corebts', 'Jan 2021 - Apr 2025'],
    ['skyline', 'Oct 2017 - Jan 2021'],
    ['west', 'May 2015 - Oct 2017'],
    ['bestbuy', 'Aug 2013 - Jul 2015'],
  ]);
});
