import { cardTechnologies, filterCatalogue, technologyCounts } from '../../../projects/catalogue/catalogue';

const allProjects = { kind: 'all', company: '', match: 'all', technologies: [] } as const;
export const counts = technologyCounts(allProjects);

export function traceProjects(technology: string) {
  const { professional, personal } = filterCatalogue({ ...allProjects, technologies: [technology] });
  const cards = [...professional, ...personal];
  return cards.map((card) => {
    const context = 'company' in card ? card.company : card.category;
    const duplicate = cards.some((other) => other !== card && other.title === card.title);
    // A single case study covers the whole card. Grouped contributions only link
    // to the children that used this technology.
    const links =
      'projects' in card
        ? card.projects
            .filter((child) => child.route && (card.projects.length === 1 || child.technologies.includes(technology)))
            .map((child) => ({ label: card.projects.length === 1 ? 'View project' : child.name, route: child.route }))
        : [{ label: 'View project', route: card.route }];
    return {
      id: card.id,
      title: card.title,
      label: duplicate ? `${card.title} · ${context}` : card.title,
      context,
      technologies: [...new Set(cardTechnologies(card))],
      links,
      githubUrl: 'projects' in card && !card.projects.some((child) => child.route) ? card.githubUrl : undefined,
    };
  });
}
