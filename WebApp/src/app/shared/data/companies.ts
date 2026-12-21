import { calculateYearsBetweenDates } from '../utils/date.utils';

// Acquisition history entry
interface AcquisitionEntry {
  companyId: string; // References company ID in COMPANIES object
  dateStart: string;
  dateEnd?: string;
  position: string;
}

// Acquisition successor (what company acquired this one)
interface AcquisitionSuccessor {
  companyId: string; // References company ID in COMPANIES object
  acquisitionDate: string;
}

export interface CompanyInfo {
  id: string;
  displayName: string;
  name: string;
  logoSrc: string;
  logoAlt: string;
  logoBackground: 'white' | 'black' | 'dark';
  website?: string;
  location: string;
  position: string;
  dateStart: string;
  dateEnd?: string;
  department?: string;
  acquisitionChain?: readonly AcquisitionEntry[];
  acquiredBy?: AcquisitionSuccessor;
  colorScheme: {
    theme: string;
    primary: string;
    secondary: string;
    accent: string;
  };
  projectLabel?: string;
  description: string;
  achievements?: readonly string[];
  experienceRoute: string;
  projectsRoute: string;
  projects: readonly { name: string; route: string }[];
}

export const FARMLINK_ACHIEVEMENTS = [
  "Turned a 90-day proof of concept into SECURA Insurance's complete FarmLink front-end rewrite with a six-person team, replacing a 40-year-old desktop application with Blazor and .NET",
  'Passed all 1,369 automated parity tests without changing a single rating result on work previously estimated at more than two years',
  'Created custom AI skills and plugins for FarmLink to support backlog management, legacy requirements extraction, migration work, and reviews',
  'Earned a 2026 Insurance Technology Impact Award for the FarmLink modernization',
] as const;

export const COMPANIES = {
  'nri-na': {
    id: 'nri-na',
    displayName: 'NRI-NA',
    name: 'NRI-NA',
    logoSrc: 'assets/images/nri-logo.png',
    logoAlt: 'NRI-NA logo',
    logoBackground: 'white',
    website: 'https://www.nri.com/en/worldwide/americas',
    location: 'Appleton, WI',
    position: 'Solution Architect',
    dateStart: '2017-10',
    department: 'Modern Business Unit',
    acquisitionChain: [
      {
        companyId: 'nri-na',
        dateStart: '2025-04',
        position: 'Senior Software Engineer → Solution Architect',
      },
      {
        companyId: 'corebts',
        dateStart: '2021-01',
        dateEnd: '2025-04',
        position: 'Software Engineer → Senior Software Engineer',
      },
      {
        companyId: 'skyline',
        dateStart: '2017-10',
        dateEnd: '2021-01',
        position: 'Software Engineer',
      },
    ],
    colorScheme: {
      theme: 'nri',
      primary: 'blue-500',
      secondary: 'indigo-600',
      accent: 'sky-600',
    },
    description:
      'I joined Skyline Technologies in 2017 and stayed through two acquisitions, first by Core BTS and then by NRI-NA. I progressed from Software Engineer to Senior Software Engineer and then Solution Architect. At NRI-NA, my work has included replacing legacy insurance applications and helping underwriters review submissions.',
    achievements: [
      ...FARMLINK_ACHIEVEMENTS,
      "Designed and implemented SECURA Insurance's Underwriting Workbench front-end and API layers with a small team, replacing spreadsheet and email-based intake, manual data entry, and manual approval workflows",
      'Built an AI classification pipeline that converts emailed forms and attachments into structured records for underwriter review and correction',
      'Added data-enrichment workflows that retrieve information from external endpoints and use AI-assisted normalization before underwriting review',
      'Expanded a 90-day proof of concept into a longer-term modernization effort focused on reducing manual-processing costs',
      'Led SECURA Insurance MuleSoft-to-.NET modernization, delivering a migration estimated at 3-4 years in 11 months while eliminating roughly $500K+ in annual licensing costs',
      'Created LLM agents, skills, commands, and MCP servers to analyze legacy MuleSoft systems, document behavior, and guide feature-parity implementation in custom .NET APIs',
      'Established comprehensive unit test coverage for migrated APIs where no equivalent automated regression suite previously existed',
    ],
    experienceRoute: '/experience/nri-na',
    projectsRoute: '/projects/professional/nri-na',
    projects: [
      { name: 'MuleSoft Migrator', route: 'mulesoft-migrator' },
      { name: 'Underwriting Workbench', route: 'underwriting-workbench' },
      { name: 'FarmLink Modernization', route: 'farmlink-modernization' },
      { name: 'Accident & Health', route: 'accident-health' },
      { name: 'AI Resource Staffing', route: 'ai-resource-staffing' },
      { name: 'Tax Document Analysis', route: 'tax-document-analysis' },
      { name: 'Do It Best', route: 'doitbest' },
    ],
  },

  corebts: {
    id: 'corebts',
    displayName: 'Core BTS',
    name: 'Core BTS',
    logoSrc: 'assets/images/corebts.webp',
    logoAlt: 'Core BTS logo',
    logoBackground: 'black',
    website: 'https://www.corebts.com',
    location: 'Appleton, WI',
    position: 'Software Engineer → Senior Software Engineer',
    dateStart: '2017-10',
    dateEnd: '2025-04',
    department: 'Modern Business Unit',
    acquisitionChain: [
      {
        companyId: 'skyline',
        dateStart: '2017-10',
        dateEnd: '2021-01',
        position: 'Software Engineer',
      },
    ],
    acquiredBy: {
      companyId: 'nri-na',
      acquisitionDate: '2025-04',
    },
    colorScheme: {
      theme: 'green',
      primary: 'emerald-600',
      secondary: 'teal-500',
      accent: 'green-500',
    },
    description:
      'I continued as a Software Engineer when Core BTS acquired Skyline Technologies in January 2021. Core BTS promoted me to Senior Software Engineer in January 2022. I stayed on through the NRI-NA acquisition in April 2025.',
    achievements: [
      'Modernized ColdFusion applications with Angular and NgRx',
      'Built a PDF viewer with Fabric.js so users could annotate documents stored in Azure Blob Storage',
      'Wrote Kafka connectors, consumers and stream processors in C# and Java for an accounting system replacing a mainframe',
      'Led the implementation of token-based authentication and role checks for Angular applications and Java APIs',
      'Managed Azure resources with Bicep and Kubernetes deployments with Helm',
      'Prioritized work with business users, architects and the engineers maintaining the legacy systems',
      'Mentored junior developers through code reviews and one-on-one meetings',
    ],
    experienceRoute: '/experience/corebts',
    projectsRoute: '/projects/professional/corebts',
    projects: [
      { name: 'Do It Best', route: 'doitbest' },
      { name: 'Kroger', route: 'kroger' },
    ],
  },

  skyline: {
    id: 'skyline',
    displayName: 'Skyline Technologies',
    name: 'Skyline Technologies',
    logoSrc: './assets/images/skyline-technologies.png',
    logoAlt: 'Skyline Technologies logo',
    logoBackground: 'white',
    website: 'https://www.skylinetechnologies.com',
    location: 'Appleton, WI',
    position: 'Software Engineer',
    dateStart: '2017-10',
    dateEnd: '2021-01',
    department: 'Development Team',
    acquiredBy: {
      companyId: 'corebts',
      acquisitionDate: '2021-01',
    },
    colorScheme: {
      theme: 'blue',
      primary: 'blue-800',
      secondary: 'sky-400',
      accent: 'cyan-500',
    },
    description:
      'I worked on mobile apps, public websites and reporting tools for Skyline clients. I built forms for comparing health plans and finding doctors, converted school reports to Angular and worked on rebate processing and database deployments for Express Scripts.',
    experienceRoute: '/experience/skyline',
    projectsRoute: '/projects/professional/skyline',
    projects: [
      { name: 'Express Scripts', route: 'express-scripts' },
      { name: 'Renaissance Learning', route: 'renaissance-learning' },
      { name: 'ClearTrend', route: 'cleartrend' },
      { name: 'Network Health', route: 'network-health' },
      { name: 'Mile of Music', route: 'mile-of-music' },
      { name: 'J.J. Keller', route: 'jj-keller' },
    ],
  },

  west: {
    id: 'west',
    displayName: 'West Corporation',
    name: 'West Corporation',
    logoSrc: './assets/images/west.jpg',
    logoAlt: 'West Corporation logo',
    logoBackground: 'white',
    website: 'https://www.west.com',
    location: 'Appleton, WI',
    position: 'Programmer',
    dateStart: '2015-05',
    dateEnd: '2017-10',
    department: 'IT Department',
    colorScheme: {
      theme: 'red',
      primary: 'red-600',
      secondary: 'orange-600',
      accent: 'yellow-600',
    },
    projectLabel: 'Tools Built',
    description:
      "As a Programmer at West, I built tools to find client databases and check SSIS job schedules. I extended my supervisor's OnContact Quick Launch tool to clear caches and switch database settings for CRM developers. I later brought both search tools and work requests into one ASP.NET MVC portal.",
    experienceRoute: '/experience/west',
    projectsRoute: '/projects/professional/west',
    projects: [
      { name: 'Database Tool', route: 'database-tool' },
      { name: 'IT Portal', route: 'it-portal' },
      { name: 'Quick Launch', route: 'quick-launch' },
    ],
  },

  bestbuy: {
    id: 'bestbuy',
    displayName: 'Best Buy Geek Squad',
    name: 'Best Buy Geek Squad',
    logoSrc: './assets/images/geeksquad.jpg',
    logoAlt: 'Best Buy Geek Squad logo',
    logoBackground: 'dark',
    website: 'https://www.bestbuy.com/site/geek-squad',
    location: 'Appleton, WI',
    position: 'Advanced Repair Agent',
    dateStart: '2013-08',
    dateEnd: '2015-07',
    department: 'Geek Squad Services',
    colorScheme: {
      theme: 'orange',
      primary: 'orange-800',
      secondary: 'gray-900',
      accent: 'orange-600',
    },
    description:
      'As an Advanced Repair Agent, I built a C# desktop app to track sales and budgets for our Geek Squad team. I used WPF and SQL Server so our manager could import corporate budgets and export sales reports by employee or date range.',
    experienceRoute: '/experience/bestbuy',
    projectsRoute: '/projects/professional/geeksquad',
    projects: [{ name: 'Stat Tracker', route: 'stat-tracker' }],
  },
} as const satisfies Record<string, CompanyInfo>;

export function getCompanyWithTenure(id: keyof typeof COMPANIES): CompanyInfo & { years: string } {
  const company: CompanyInfo = COMPANIES[id];
  return { ...company, years: calculateYearsBetweenDates(company.dateStart, company.dateEnd) };
}

export function getAllCompanies(): CompanyInfo[] {
  return Object.values(COMPANIES);
}

// Derive card status based on career progression
export function getResumeCardStatus(
  companyId: keyof typeof COMPANIES
): 'success' | 'primary' | 'warning' | 'danger' | 'info' {
  // Career progression order (most recent to oldest)
  const careerOrder: (keyof typeof COMPANIES)[] = ['nri-na', 'corebts', 'skyline', 'west', 'bestbuy'];
  const index = careerOrder.indexOf(companyId);

  if (index === 0) return 'success'; // Current role
  if (index === 1) return 'primary'; // Recent role
  if (index <= 3) return 'primary'; // Mid-career roles
  return 'warning'; // Early career role
}

// For professional projects grid compatibility
export function getCompaniesForProfessionalGrid() {
  return getAllCompanies().map((company) => ({
    title: `${company.displayName} Projects`,
    description: company.description.split('.')[0], // First sentence for brevity
    company: company.displayName,
    route: company.experienceRoute,
    logo: company.logoSrc,
    theme: company.colorScheme.theme,
    logoBackground: company.logoBackground,
    projects: [], // Will be populated by project data separately
  }));
}
