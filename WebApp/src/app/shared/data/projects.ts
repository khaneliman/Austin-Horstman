import { COMPANIES, getResumeCardStatus } from './companies';

export interface ProjectInfo {
  name: string;
  description: string;
  route: string;
  status?: string;
  technologies: readonly string[];
  isNew: boolean;
}

export const PROJECT_DETAILS = {
  doitbest: {
    description:
      'I wrote Kafka connectors, consumers and stream processors in C# and Java to move accounting work off a mainframe.',
    technologies: ['C#', 'Java', 'Kafka', 'Oracle', 'Azure', 'Kubernetes'],
  },
  kroger: {
    description:
      'I modernized ColdFusion applications with Angular and NgRx and built tools for viewing and annotating pharmacy documents.',
    technologies: ['Angular', 'NgRx', 'Fabric.js', 'Azure', 'ColdFusion'],
  },
  'renaissance-learning': {
    description:
      'I converted school reports from SQL Server Reporting Services to an Angular application that queried data with GraphQL.',
    technologies: ['Angular', 'GraphQL', 'TypeScript', 'SSRS'],
  },
  'mile-of-music': {
    description: 'I added music playback and connected social feeds to the festival app for iOS and Android.',
    technologies: ['Xamarin', 'C#', 'ASP.NET', 'Azure', 'iOS', 'Android'],
  },
  'jj-keller': {
    description:
      'Truck drivers used this iOS logbook to track driving time and required breaks. I worked on syncing records and logging device errors.',
    technologies: ['Objective-C', 'iOS', 'SQLite', 'SQL Server', 'ASP.NET', 'C#'],
  },
  'express-scripts': {
    description:
      'I updated the drug rebate applications, redesigned how they exchanged data and automated database deployments.',
    technologies: [
      'Angular',
      'AngularJS',
      'C#',
      'ASP.NET',
      '.NET Core',
      'SQL Server',
      'SSIS',
      'SSRS',
      'Teradata',
      'Jenkins',
    ],
  },
  cleartrend: {
    description:
      'I built reusable React components for uploading and deleting images on an investment research website.',
    technologies: ['React', 'Redux', '.NET Core', 'JavaScript', 'HTML'],
  },
  'network-health': {
    description:
      'I built pages and forms on a public insurance website so visitors could compare plans and find doctors in their network.',
    technologies: ['C#', '.NET Core', 'ASP.NET Core MVC', 'JavaScript', 'SQL Server', 'EF Core'],
  },
  'stat-tracker': {
    description:
      'I built and deployed a Windows desktop app for our Geek Squad team to compare daily sales with the store budget.',
    technologies: ['C#', 'WPF', '.NET Framework', 'SQL Server'],
  },
  'database-tool': {
    description:
      'I built two desktop search tools so developers could find client databases and check when data transfer jobs ran.',
    technologies: ['C#', 'WinForms', '.NET Framework', 'SQL Server', 'SSIS'],
  },
  'it-portal': {
    description:
      'I brought database search, job schedules and work requests together in one website for the IT department.',
    technologies: ['ASP.NET', 'C#', 'JavaScript', 'jQuery', 'Bootstrap', 'SQL Server', 'SSIS'],
  },
  'quick-launch': {
    description:
      "I extended my supervisor's OnContact launcher so developers could switch client databases and start the CRM with a clean cache.",
    technologies: ['C#', 'WinForms', '.NET Framework', 'OnContact'],
  },
  'ai-resource-staffing': {
    description:
      'Staffing teams could describe the skills a project needed and search for colleagues in a conversational interface.',
    technologies: ['React', 'Remix', 'TypeScript', 'Azure OpenAI', 'SharePoint API', 'Microsoft Graph'],
  },
  'tax-document-analysis': {
    description: 'AI-powered tax document relevance analysis and business impact assessment tool',
    technologies: ['React', 'Remix', 'TypeScript', 'Azure OpenAI', 'PDF Processing', 'Zod Validation'],
  },
  'mulesoft-migrator': {
    description:
      'LLM-assisted SECURA Insurance modernization that migrated MuleSoft systems to custom .NET APIs with feature parity, documentation, and new unit test coverage',
    technologies: ['.NET APIs', 'MuleSoft', 'o4-mini', 'Claude Code', 'Codex CLI', 'MCP Servers'],
  },
  'farmlink-modernization': {
    description:
      "AI-assisted rewrite of SECURA Insurance's 40-year-old FarmLink desktop front end with Blazor and .NET",
    status: 'Completed',
    technologies: ['Blazor', '.NET', 'AI Agents', 'Azure DevOps', 'Agent Skills', 'Custom Plugins'],
  },
  'accident-health': {
    description:
      'New agent-facing quote UI that aims to reuse Underwriting Workbench ingestion and extraction to pre-populate quotes for insurance agents',
    status: 'In development',
    technologies: [],
  },
  'underwriting-workbench': {
    description:
      'AI-assisted underwriting platform that replaces spreadsheet and email intake with structured classification, enrichment, and human review workflows',
    status: 'Long-term',
    technologies: [
      'AI-Assisted Development',
      'API Design',
      'AI Classification',
      'Email Ingestion',
      'Data Enrichment',
      'Human Review',
    ],
  },
} as const;

export function getProjectsForCompany(companyKey: keyof typeof COMPANIES): ProjectInfo[] {
  const company = COMPANIES[companyKey];
  return company.projects.map(({ name, route }) => ({
    ...PROJECT_DETAILS[route],
    name,
    route: `${company.projectsRoute}/${route}`,
    isNew: route === 'accident-health',
  }));
}

export function generateProfessionalProjectsGrid() {
  return Object.values(COMPANIES)
    .filter((company) => company.projects.length)
    .map((company) => ({
      title: `${company.displayName} Projects`,
      description: company.description.split('.')[0] || company.description,
      company: company.displayName,
      route: company.experienceRoute,
      logo: company.logoSrc,
      theme: company.colorScheme.theme,
      logoBackground: company.logoBackground,
      projects: getProjectsForCompany(company.id).map(({ name, route }) => ({ name, route })),
    }));
}

export function getResumeProjectCards() {
  return Object.values(COMPANIES).flatMap((company) =>
    getProjectsForCompany(company.id).map(({ name, route, description, technologies, isNew }) => ({
      id: route.slice('/projects/professional/'.length),
      title: name,
      company: company.displayName,
      status: getResumeCardStatus(company.id),
      description,
      technologies,
      isNew,
      route,
    }))
  );
}

export function selectProjectCards<T extends { id: string }>(cards: readonly T[], ids: readonly string[]): T[] {
  const byId = new Map<string, T>();
  for (const card of cards) {
    if (byId.has(card.id)) throw new Error(`Duplicate project card ID '${card.id}'`);
    byId.set(card.id, card);
  }
  const selectedIds = new Set<string>();
  return ids.map((id) => {
    if (selectedIds.has(id)) throw new Error(`Duplicate selected project ID '${id}'`);
    selectedIds.add(id);
    const card = byId.get(id);
    if (!card) throw new Error(`Missing project card ID '${id}'`);
    return card;
  });
}
