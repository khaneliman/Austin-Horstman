import type { CompanyId } from '../data/companies';

export interface QuickStat {
  label: string;
  value: string;
}

export interface Feature {
  title: string;
  description: string;
}

export interface CasePanelConfig {
  status?: string;
}

export interface ContentSection {
  title: string;
  content: string;
  items?: string[];
}

export interface ProjectDetailConfig {
  casePanel?: CasePanelConfig;

  // Navigation
  backRoute: string;
  backLabel: string;
  companyKey: CompanyId;

  // Content
  title: string;
  description: string;
  outcome?: string;
  technologies: readonly string[];
  quickStats?: QuickStat[];
  overview: ContentSection;
  features: Feature[];
  technicalDetails?: ContentSection[];
  specialSections?: ContentSection[];
  impact?: string;
  keyTakeaways?: string[];

  // Layout Options
  showQuickStats: boolean;
  showTechnicalHighlights: boolean;
  showImpactSection: boolean;
}

export type ProjectDetailEntry = Omit<ProjectDetailConfig, 'backRoute' | 'backLabel'>;
