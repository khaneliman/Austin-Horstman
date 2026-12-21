import { describe, expect, it } from 'bun:test';
import {
  generateProfessionalProjectsGrid,
  getProjectsForCompany,
  getResumeProjectCards,
  selectProjectCards,
} from './projects';

describe('Projects Data', () => {
  it('keeps the same Do It Best work under both company routes', () => {
    const cards = getResumeProjectCards().filter((card) => card.title === 'Do It Best');
    expect(cards.map((card) => card.id)).toEqual(['nri-na/doitbest', 'corebts/doitbest']);
    expect(cards[0]?.technologies).toContain('Kafka');
    expect(cards[0]?.technologies).toEqual(cards[1]?.technologies);
    expect(cards[0]?.description).toEqual(cards[1]?.description);
  });

  it('should get projects for valid company', () => {
    const projects = getProjectsForCompany('corebts');
    expect(Array.isArray(projects)).toBe(true);
    expect(projects.length).toBeGreaterThan(0);
  });

  it('should have valid project structure', () => {
    const projects = getProjectsForCompany('corebts');

    projects.forEach((project) => {
      expect(project).toHaveProperty('name');
      expect(project).toHaveProperty('route');
      expect(typeof project.name).toBe('string');
      expect(typeof project.route).toBe('string');
    });
  });

  it('should handle different companies', () => {
    const corebtsProjects = getProjectsForCompany('corebts');
    const skylineProjects = getProjectsForCompany('skyline');

    expect(Array.isArray(corebtsProjects)).toBe(true);
    expect(Array.isArray(skylineProjects)).toBe(true);
  });

  it('should use geeksquad route paths for Best Buy project grid links', () => {
    const projectsGrid = generateProfessionalProjectsGrid();
    const bestBuyGrid = projectsGrid.find((company) => company.company === 'Best Buy Geek Squad');

    expect(bestBuyGrid).toBeDefined();
    expect(bestBuyGrid?.projects[0]?.route).toBe('/projects/professional/geeksquad/stat-tracker');
  });

  it('should route company grid calls to canonical experience pages', () => {
    const projectsGrid = generateProfessionalProjectsGrid();

    projectsGrid.forEach((company) => {
      expect(company.route.startsWith('/experience/')).toBe(true);
    });
  });

  it('should expose FarmLink as an NRI-NA project card', () => {
    const farmLink = getResumeProjectCards().find((project) => project.title === 'FarmLink Modernization');

    expect(farmLink).toBeDefined();
    expect(farmLink?.route).toBe('/projects/professional/nri-na/farmlink-modernization');
    expect(farmLink?.technologies).toContain('Blazor');
    expect(farmLink?.technologies).toContain('Azure DevOps');
  });

  it('should expose the Underwriting Workbench as an NRI-NA project card', () => {
    const workbench = getResumeProjectCards().find((project) => project.title === 'Underwriting Workbench');

    expect(workbench).toBeDefined();
    expect(workbench?.route).toBe('/projects/professional/nri-na/underwriting-workbench');
    expect(workbench?.technologies).toContain('AI Classification');
    expect(workbench?.technologies).toContain('Data Enrichment');

    const profileProject = getProjectsForCompany('nri-na').find((project) => project.name === 'Underwriting Workbench');
    expect(profileProject?.status).toBe('Long-term');
  });

  it('should label resume project cards with the company that delivered them', () => {
    const cards = getResumeProjectCards();

    expect(cards.find((project) => project.title === 'FarmLink Modernization')?.company).toBe('NRI-NA');
    expect(cards.find((project) => project.title === 'Kroger')?.company).toBe('Core BTS');
    expect(cards.find((project) => project.title === 'Stat Tracker')?.company).toBe('Best Buy Geek Squad');
  });
});

describe('stable project card selection', () => {
  const ids = [
    'nri-na/mulesoft-migrator',
    'nri-na/underwriting-workbench',
    'nri-na/farmlink-modernization',
    'nri-na/accident-health',
  ];
  it('selects the professional sequence by identity, independent of titles and source order', () => {
    const cards = getResumeProjectCards()
      .reverse()
      .map((card) => ({ ...card, title: 'Renamed' }));
    expect(selectProjectCards(cards, ids).map((card) => card.id)).toEqual(ids);
    expect(
      getProjectsForCompany('nri-na')
        .slice(0, 4)
        .map((card) => card.route.split('/').pop())
    ).toEqual(ids.map((id) => id.split('/').pop()));
  });
  it('uses unique route identities even across shared project names', () => {
    const cards = getResumeProjectCards();
    expect(new Set(cards.map((card) => card.id)).size).toBe(cards.length);
    for (const card of cards) expect(card.route).toBe(`/projects/professional/${card.id}`);
  });
  it('rejects missing selections and duplicate source or selection IDs', () => {
    const cards = getResumeProjectCards();
    expect(() => selectProjectCards(cards, ['missing'])).toThrow('Missing project card ID');
    expect(() => selectProjectCards(cards, ['nri-na/mulesoft-migrator', 'nri-na/mulesoft-migrator'])).toThrow(
      'Duplicate selected project ID'
    );
    expect(() => selectProjectCards([{ id: 'same' }, { id: 'same' }], [])).toThrow('Duplicate project card ID');
  });
  it('marks only Accident & Health as new with no supplied technology stack', () => {
    const cards = getResumeProjectCards().filter((card) => card.isNew);
    expect(cards.map((card) => card.id)).toEqual(['nri-na/accident-health']);
    expect(cards[0]?.technologies).toEqual([]);
  });
});
