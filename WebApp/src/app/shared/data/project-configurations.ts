import { ProjectDetailConfig } from '../interfaces/project-detail.interface';
import { PROJECT_DETAILS } from './projects';

export const PROJECT_CONFIGURATIONS: Record<string, ProjectDetailConfig> = {
  'accident-health': {
    backRoute: '/experience/nri-na',
    backLabel: 'Back to NRI-NA Experience',
    companyKey: 'nri-na',
    title: 'Accident & Health',
    description:
      'A new agent-facing quote interface that aims to reuse Underwriting Workbench backend ingestion and extraction to pre-populate quotes for insurance agents.',
    casePanel: { eyebrow: 'New', title: 'Agent-facing quote workflow', status: 'In development' },
    technologies: PROJECT_DETAILS['accident-health'].technologies,
    quickStats: [{ label: 'Role', value: 'UI team', icon: 'heroUserGroup' }],
    overview: {
      title: 'Project Overview',
      content:
        'Accident & Health is a new effort building on the approach used for Underwriting Workbench and FarmLink, with a new UI and design path. Unlike the underwriter-facing Workbench, this interface is for insurance agents.',
      icon: 'heroDocumentText',
    },
    features: [
      {
        title: 'Quote pre-population',
        description:
          'Aims to reuse the underlying Underwriting Workbench backend ingestion and extraction to pre-populate quotes for insurance agents.',
        icon: 'heroDocumentText',
      },
      {
        title: 'UI integration',
        description: 'Austin is on the UI team integrating the new design and backends.',
        icon: 'heroComputerDesktop',
      },
    ],
    showQuickStats: true,
    showTechnicalHighlights: false,
    showImpactSection: false,
  },
  'renaissance-learning': {
    ...PROJECT_DETAILS['renaissance-learning'],
    backRoute: '/experience/skyline',
    backLabel: 'Back to Skyline Experience',
    companyKey: 'skyline',
    title: 'Renaissance Learning',
    quickStats: [
      { label: 'Dates', value: 'Apr–Jul 2018', icon: 'heroCalendarDays' },
      { label: 'Role', value: 'Software Engineer', icon: 'heroCodeBracket' },
    ],
    overview: {
      title: 'Moving reports to Angular',
      content:
        'I rebuilt existing SQL Server Reporting Services (SSRS) reports in Angular 5 and TypeScript. I wrote GraphQL queries to fetch the data each report needed and extended the query options on the server.',
    },
    features: [],
    showQuickStats: true,
    showTechnicalHighlights: true,
    showImpactSection: false,
  },

  'quick-launch': {
    ...PROJECT_DETAILS['quick-launch'],
    backRoute: '/experience/west',
    backLabel: 'Back to West Experience',
    companyKey: 'west',
    title: 'OnContact Quick Launch',
    quickStats: [
      { label: 'Year', value: '2016', icon: 'heroCalendarDays' },
      { label: 'Role', value: 'Programmer', icon: 'heroCodeBracket' },
    ],
    overview: {
      title: 'Switching between client databases',
      content:
        'Developers worked with different client installations of OnContact. I added a database search to the Windows Forms launcher so they could find the right database as they opened the application. The launcher cleared locally cached code and updated the configuration files to point to that database.',
    },
    features: [],
    showQuickStats: true,
    showTechnicalHighlights: true,
    showImpactSection: false,
  },

  'it-portal': {
    ...PROJECT_DETAILS['it-portal'],
    backRoute: '/experience/west',
    backLabel: 'Back to West Experience',
    companyKey: 'west',
    title: 'West IT Portal',
    quickStats: [
      { label: 'Year', value: '2017', icon: 'heroCalendarDays' },
      { label: 'Role', value: 'Programmer', icon: 'heroCodeBracket' },
    ],
    overview: {
      title: 'Bringing desktop tools to the web',
      content:
        'The IT team used several internal sites and Windows applications every day. I built an ASP.NET MVC portal that linked to or embedded those sites and brought two common tasks into the browser.',
      items: [
        'I ported my database and SSIS job searches to the web using JavaScript, jQuery and Bootstrap.',
        'I rebuilt the work request form and ticket workflow that had lived in a separate Windows CRM application.',
      ],
    },
    features: [],
    showQuickStats: true,
    showTechnicalHighlights: true,
    showImpactSection: false,
  },

  'database-tool': {
    ...PROJECT_DETAILS['database-tool'],
    backRoute: '/experience/west',
    backLabel: 'Back to West Experience',
    companyKey: 'west',
    title: 'Database and SSIS Job Search',
    quickStats: [
      { label: 'Year', value: '2016', icon: 'heroCalendarDays' },
      { label: 'Role', value: 'Programmer', icon: 'heroCodeBracket' },
    ],
    overview: {
      title: 'Searching across servers',
      content: 'I wrote two Windows Forms tools to answer questions that came up while working on client systems.',
      items: [
        'Database Search showed which server hosted each database, its CRM version and whether it was for development, testing or production.',
        'SSIS Job Search queried SQL Server Agent across servers so developers could look up a SQL Server Integration Services (SSIS) job and see its schedule.',
      ],
    },
    features: [],
    showQuickStats: true,
    showTechnicalHighlights: true,
    showImpactSection: false,
  },

  'stat-tracker': {
    ...PROJECT_DETAILS['stat-tracker'],
    backRoute: '/experience/bestbuy',
    backLabel: 'Back to Best Buy Experience',
    companyKey: 'bestbuy',
    title: 'Geek Squad Stat Tracker',
    quickStats: [
      { label: 'Year', value: '2015', icon: 'heroCalendarDays' },
      { label: 'Role', value: 'Advanced Repair Agent', icon: 'heroUser' },
    ],
    overview: {
      title: 'Tracking sales against the budget',
      content:
        'Our manager could import a corporate budget from Excel and compare employee sales with the daily budget. The app kept track of employees, positions and services and could export sales reports for one employee or for a day, week or month.',
    },
    features: [],
    technicalDetails: [
      {
        title: 'Windows desktop and SQL Server',
        content:
          'I wrote the application in C# with Windows Presentation Foundation (WPF) and shipped the SQL Server database creation script alongside the source code.',
      },
    ],
    showQuickStats: true,
    showTechnicalHighlights: true,
    showImpactSection: false,
  },

  'kroger-solutions': {
    ...PROJECT_DETAILS.kroger,
    backRoute: '/experience/corebts',
    backLabel: 'Back to Core BTS Experience',
    companyKey: 'corebts',
    title: 'Kroger',
    overview: {
      title: 'Working with pharmacy faxes',
      content:
        'Pharmacies sent and received documents by fax. I built an Angular viewer that used Fabric.js to display and annotate the PDFs. The files lived in Azure Blob Storage, and document metadata linked them to the corresponding faxes.',
    },
    features: [],
    technicalDetails: [
      {
        title: 'Modernizing ColdFusion applications',
        content:
          'I moved screens from several ColdFusion applications to Angular and used NgRx to manage application state.',
      },
    ],
    showQuickStats: false,
    showTechnicalHighlights: true,
    showImpactSection: false,
  },

  'doitbest-platform': {
    ...PROJECT_DETAILS.doitbest,
    backRoute: '/experience/corebts',
    backLabel: 'Back to Core BTS Experience',
    companyKey: 'corebts',
    title: 'Do It Best',
    overview: {
      title: 'Replacing a mainframe accounting system',
      content:
        'I worked with business users and the engineers maintaining the mainframe to set priorities for the replacement. I used Kafka to move accounting records between systems and process them as they arrived.',
    },
    features: [],
    technicalDetails: [
      {
        title: 'Access and deployment',
        content:
          'I implemented authentication with JSON Web Tokens and checked user roles in the Java REST APIs. I used Bicep to manage Azure resources and Helm to deploy services to Kubernetes.',
      },
    ],
    showQuickStats: false,
    showTechnicalHighlights: true,
    showImpactSection: false,
  },

  'ai-resource-staffing': {
    ...PROJECT_DETAILS['ai-resource-staffing'],
    backRoute: '/experience/nri-na',
    backLabel: 'Back to NRI-NA Experience',
    companyKey: 'nri-na',
    title: 'AI Resource Staffing',
    overview: {
      title: 'Finding people by skill',
      content:
        'I worked on the skills search in a chat application built with React, Remix and TypeScript. The application used Azure OpenAI and integrated with the SharePoint API and Microsoft Graph.',
    },
    features: [],
    showQuickStats: false,
    showTechnicalHighlights: true,
    showImpactSection: false,
  },

  'mulesoft-migrator': {
    // Navigation
    backRoute: '/experience/nri-na',
    backLabel: 'Back to NRI-NA Experience',
    companyKey: 'nri-na',

    // Content
    title: 'SECURA MuleSoft Migration to .NET',
    description:
      'LLM-assisted enterprise modernization that migrated SECURA Insurance MuleSoft systems to custom .NET APIs with feature parity, documentation, and automated tests',
    outcome:
      'Reduced migration duration from an estimated 3-4 years to 11 months while preserving integration behavior.',
    technologies: [
      ...PROJECT_DETAILS['mulesoft-migrator'].technologies,
      'TypeScript SDKs',
      'Prompt Engineering',
      'LLM Agents',
      'Agent Skills',
      'Custom Prompts',
      'Unit Testing',
      'Claude Sonnet 3.7-4.5',
      'GPT-5.3 Codex',
      'GPT-5.4',
    ],
    quickStats: [
      { label: 'Delivery Time', value: '11mo', icon: 'heroClock' },
      { label: 'Original Estimate', value: '3-4yr', icon: 'heroCalendarDays' },
      { label: 'License Savings', value: '$500K+/yr', icon: 'heroBanknotes' },
      { label: 'Parity Target', value: '100%', icon: 'heroCheckCircle' },
    ],
    overview: {
      title: 'Project Overview',
      content:
        'For SECURA Insurance, I led and built an agent-assisted modernization workflow that migrated legacy MuleSoft services into custom .NET APIs. The project combined deep legacy analysis, generated system documentation, feature-parity implementation, and a new automated unit test foundation so the team could replace the MuleSoft runtime with maintainable internal services.',
      icon: 'heroComputerDesktop',
    },
    features: [
      {
        title: 'Agentic Legacy Analysis',
        description: 'LLM agents analyzed MuleSoft flows, dependencies, payload contracts, and integration behavior',
        icon: 'heroDocumentArrowUp',
      },
      {
        title: 'Feature-Parity .NET APIs',
        description: 'Migrated legacy integration behavior into custom .NET APIs with explicit parity tracking',
        icon: 'heroArrowPathRoundedSquare',
      },
      {
        title: 'MCP Migration Tooling',
        description: 'Built MCP servers, skills, and commands to automate repository inspection and migration work',
        icon: 'heroRectangleStack',
      },
      {
        title: 'New Regression Safety Net',
        description: 'Added unit tests around migrated behavior where the legacy system had no equivalent coverage',
        icon: 'heroChartBarSquare',
      },
    ],
    technicalDetails: [
      {
        title: 'Agentic Migration System',
        content:
          'Started with a custom TypeScript application using the model SDKs, o4-mini, and prompt orchestration available at the beginning of 2025, then migrated the workflow into Claude Code and Codex CLI as the tooling matured. Created LLM agents, reusable skills, custom prompts, commands, and MCP servers that could inspect MuleSoft repositories, summarize flows, identify dependencies, map data transformations, and produce implementation guidance.',
        icon: 'heroCog6Tooth',
      },
      {
        title: '.NET API Migration',
        content:
          'Translated MuleSoft HTTP listeners, flows, sub-flows, connector behavior, and error handling into custom .NET APIs with clear service boundaries. The migration preserved externally visible behavior while replacing MuleSoft-specific runtime concerns with maintainable .NET implementation patterns.',
        icon: 'heroArrowPathRoundedSquare',
      },
      {
        title: 'Documentation and Test Coverage',
        content:
          'Produced full analysis documentation explaining how the legacy systems worked before migration, including endpoint behavior, orchestration logic, data transformations, dependencies, and operational assumptions. Added unit tests for the new APIs to create regression coverage the original MuleSoft implementation did not have.',
        icon: 'heroComputerDesktop',
      },
    ],
    specialSections: [
      {
        title: 'Model and Workflow Evolution',
        content:
          'The project followed the 2025 model lifecycle from early o4-mini and Claude Sonnet 3.7 usage to Claude Sonnet 4.5, then shifted into GPT-5.3 Codex and GPT-5.4 as those became stronger for repository-scale implementation. The team used a repeatable analyze, document, implement, and verify loop where agents performed legacy discovery, engineers reviewed the findings, .NET APIs were implemented against documented behavior, and tests verified feature parity before rollout.',
        icon: 'heroBeaker',
        type: 'text',
      },
    ],
    impact:
      'Delivered an effort estimated at 3-4 years in 11 months, retired MuleSoft licensing exposure worth roughly $500K+ per year, reduced migration risk through documented legacy behavior, and left SECURA Insurance with custom .NET APIs backed by automated tests.',
    keyTakeaways: [
      'Compressed a 3-4 year estimate into 11 months by pairing agent-driven legacy analysis with engineer-reviewed .NET implementation.',
      'Removed roughly $500K+/yr of MuleSoft licensing while preserving externally visible integration behavior.',
      'Established a repeatable analyze → document → implement → verify loop using Claude Code, Codex CLI, and custom MCP servers.',
      'Introduced an automated regression test suite where the legacy MuleSoft runtime previously had none.',
    ],

    // Layout Options
    showQuickStats: true,
    showTechnicalHighlights: true,
    showImpactSection: true,
  },

  'underwriting-workbench': {
    // Navigation
    backRoute: '/experience/nri-na',
    backLabel: 'Back to NRI-NA Experience',
    companyKey: 'nri-na',

    // Content
    title: 'Underwriting Workbench',
    description:
      'AI-assisted underwriting platform that replaces spreadsheet and email intake with structured classification, enrichment, and human review workflows',
    outcome:
      'Extended a 90-day proof of concept into a longer-term project that converts emailed submissions into structured, enriched records for underwriter review.',
    technologies: PROJECT_DETAILS['underwriting-workbench'].technologies,
    quickStats: [
      { label: 'Initial Scope', value: '90-day POC', icon: 'heroClock' },
      { label: 'Delivery', value: 'Long-term', icon: 'heroArrowPath' },
      { label: 'Intake', value: 'Email + files', icon: 'heroDocumentArrowUp' },
      { label: 'Review', value: 'Underwriter', icon: 'heroUser' },
    ],
    overview: {
      title: 'Project Overview',
      content:
        'SECURA Insurance relied on spreadsheets, emailed forms and attachments, manual data entry, and manual approval steps for underwriting intake. A small team designed and implemented a new application with front-end and API layers, structured submission data, and an underwriter review workflow.',
      icon: 'heroClipboardDocumentList',
    },
    features: [
      {
        title: 'Automated Submission Intake',
        description: 'Processes forms and attachments received through email instead of relying on manual data entry',
        icon: 'heroDocumentArrowUp',
      },
      {
        title: 'AI Classification',
        description: 'Parses submitted form text and stores the extracted values as structured application data',
        icon: 'heroSparkles',
      },
      {
        title: 'Underwriter Review',
        description: 'Presents classified data for an underwriter to review and correct before it moves forward',
        icon: 'heroUser',
      },
      {
        title: 'Data Enrichment',
        description: 'Retrieves data from external endpoints and uses AI-assisted normalization to align the results',
        icon: 'heroCloudArrowDown',
      },
    ],
    technicalDetails: [
      {
        title: 'AI-Assisted Application Delivery',
        content: 'The team used AI to help design and implement the application front end and API layers.',
        icon: 'heroCodeBracket',
      },
      {
        title: 'Classification Pipeline',
        content:
          'The ingestion workflow parses text from emailed forms and attachments, classifies the submitted information, and persists it in a structured format. The workbench then exposes the record for human review and correction.',
        icon: 'heroCircleStack',
      },
      {
        title: 'Enrichment and Normalization',
        content:
          'A later workflow retrieves supporting information from multiple external endpoints. AI-assisted normalization converts inconsistent source data into a consistent representation for the underwriter.',
        icon: 'heroArrowPathRoundedSquare',
      },
    ],
    specialSections: [
      {
        title: 'Proof of Concept to Long-Term Delivery',
        content:
          'The work began as a 90-day proof of concept with a small team. It continued as a longer-term modernization effort focused on reducing spreadsheet handling, manual data entry, and manual-processing costs.',
        icon: 'heroRocketLaunch',
        type: 'text',
      },
    ],
    impact:
      'Replaces manual email and spreadsheet handling with structured intake, AI-assisted classification, data enrichment, and underwriter-controlled correction. The longer-term effort targets lower manual-processing costs without removing human review.',
    keyTakeaways: [
      'Extended a 90-day proof of concept into a longer-term underwriting modernization effort.',
      'Converted emailed forms and attachments into structured records through an AI classification pipeline.',
      'Kept underwriters in control by making extracted and enriched data reviewable and correctable.',
      'Reduced dependence on spreadsheets, manual data entry, and manual approval steps.',
    ],

    // Layout Options
    showQuickStats: true,
    showTechnicalHighlights: true,
    showImpactSection: true,
  },

  'farmlink-modernization': {
    // Navigation
    backRoute: '/experience/nri-na',
    backLabel: 'Back to NRI-NA Experience',
    companyKey: 'nri-na',

    // Content
    title: 'FarmLink Modernization',
    description:
      "AI-assisted rewrite of SECURA Insurance's 40-year-old FarmLink rating and quoting desktop front end with Blazor and .NET",
    outcome:
      'Delivered the complete browser-based front end in 90 days and passed all 1,369 parity tests without changing a single rating result.',
    technologies: [...PROJECT_DETAILS['farmlink-modernization'].technologies, 'Requirements Mapping'],
    quickStats: [
      { label: 'Delivery Time', value: '90 days', icon: 'heroClock' },
      { label: 'Core Team', value: '6 people', icon: 'heroUserGroup' },
      { label: 'Parity Tests', value: '1,369', icon: 'heroCheckCircle' },
      { label: 'Recognition', value: '2026 Impact Award', icon: 'heroStar' },
    ],
    overview: {
      title: 'Project Overview',
      content:
        "SECURA Insurance needed to replace FarmLink's 40-year-old desktop front end, which had limited documentation, Windows 11 compatibility issues, and heavy reliance on institutional knowledge. A six-person core team delivered the browser-based replacement in 90 days. Full-solution validation passed 1,369 of 1,369 parity tests without changing a single rating result.",
      icon: 'heroComputerDesktop',
    },
    features: [
      {
        title: 'AI-Assisted Discovery',
        description: 'Documented legacy behavior and mapped requirements from a system with limited documentation',
        icon: 'heroDocumentArrowUp',
      },
      {
        title: 'Front-End Parity',
        description: 'Delivered quote search, policy views, underwriting screens, and rating integration in Blazor',
        icon: 'heroArrowPathRoundedSquare',
      },
      {
        title: 'Existing System Integration',
        description:
          'Connected the new web application to the existing rating engine and quote and policy data services',
        icon: 'heroLink',
      },
      {
        title: 'Parity Validation',
        description: 'Passed all 1,369 automated tests without changing a single rating result',
        icon: 'heroCheckCircle',
      },
    ],
    technicalDetails: [
      {
        title: 'AI-Assisted Delivery Workflow',
        content:
          'The team used AI agents for code generation, requirements extraction, and validation, with Azure DevOps managing the backlog. Custom skills and plugins supported migration work and reviews while engineers maintained human oversight of AI-generated output.',
        icon: 'heroCog6Tooth',
      },
      {
        title: 'Blazor Front-End Rewrite',
        content:
          "Replaced FarmLink's desktop front end with a browser-based Blazor and .NET application. The new application preserved the insurer's existing rating engine and quote and policy data services.",
        icon: 'heroCodeBracket',
      },
      {
        title: 'Delivery Pace',
        content:
          'Reached the document-generation stage within roughly 25 business days and completed all major user-interface areas by day 40. Ongoing demonstrations and validation guided each successive sprint.',
        icon: 'heroChartBarSquare',
      },
    ],
    specialSections: [
      {
        title: 'Recognition',
        content: 'The FarmLink modernization received a 2026 Insurance Technology Impact Award.',
        icon: 'heroStar',
        type: 'text',
      },
    ],
    impact:
      'Reduced a front-end replacement estimated at more than two years to 90 days while preserving rating parity across all 1,369 automated tests.',
    keyTakeaways: [
      'Expanded a 90-day proof of concept into the complete browser-based FarmLink front end.',
      'A six-person core team delivered work previously estimated at more than two years.',
      'Passed 1,369 of 1,369 parity tests without changing a single rating result.',
      'Received a 2026 Insurance Technology Impact Award.',
    ],

    // Layout Options
    showQuickStats: true,
    showTechnicalHighlights: true,
    showImpactSection: true,
  },

  'tax-document-analysis': {
    // Navigation
    backRoute: '/experience/nri-na',
    backLabel: 'Back to NRI-NA Experience',
    companyKey: 'nri-na',

    // Content
    title: 'Tax Document Analysis System',
    description: 'LLM-powered system for automated tax document ingestion and business impact analysis',
    outcome:
      'Standardized tax-impact triage by producing confidence-based summaries for faster cross-jurisdiction review.',
    technologies: [...PROJECT_DETAILS['tax-document-analysis'].technologies, 'Tailwind CSS', 'Node.js'],
    overview: {
      title: 'Project Overview',
      content:
        'Built a React/Remix web application that helps NRI-NA tax analysts efficiently evaluate tax document relevance and generate standardized business impact summaries. The tool uses Azure OpenAI to analyze tax authority documents and determine their applicability to NRI-NA operations with confidence scoring and structured analysis.',
      icon: 'heroSparkles',
    },
    features: [
      {
        title: 'PDF Document Processing',
        description: 'Structured text extraction from tax authority PDFs',
        icon: 'heroDocumentText',
      },
      {
        title: 'Azure OpenAI Integration',
        description: 'AI-powered relevance analysis with confidence scoring',
        icon: 'heroSparkles',
      },
      {
        title: 'Zod Schema Validation',
        description: 'Structured AI responses with type safety',
        icon: 'heroShieldCheck',
      },
      {
        title: 'NRI-NA Profile Matching',
        description: 'Operational profile matching across jurisdictions',
        icon: 'heroScale',
      },
    ],
    technicalDetails: [
      {
        title: 'Document Processing & Analysis',
        content:
          'Built with React/Remix architecture using modern web technologies for efficient tax document processing. Uses pdf-parse and pdfjs-dist libraries to extract structured text content from tax authority PDFs. Designed to run locally with direct access to folder-based document collections. Leverages Azure OpenAI GPT models for intelligent document relevance analysis.',
        icon: 'heroCog6Tooth',
      },
      {
        title: 'AI-Powered Relevance Analysis',
        content:
          "Implements structured AI analysis using Zod schema validation for consistent, reliable results. Analyzes each document against NRI-NA's operational footprint including office locations, business activities, and corporate structure. Provides HIGH/MEDIUM/LOW confidence levels with detailed reasoning chains. Uses Zod schemas to ensure consistent AI response format with type safety. Creates standardized business-focused summaries with citations to source documents.",
        icon: 'heroScale',
      },
      {
        title: 'Tax Analyst Workflow',
        content:
          'Designed for tax professionals to efficiently process multiple documents with comprehensive analysis. Processes entire folders of tax documents from various state and federal authorities. Uses detailed company profile to evaluate relevance across geographic jurisdictions and business activities. Generates detailed impact summaries and overall tax impact reports for management review.',
        icon: 'heroDocumentText',
      },
    ],
    impact:
      'Streamlined tax analyst workflow processes, standardized impact summary generation, enabled multi-jurisdictional tax authority analysis, and improved accuracy in relevance determination.',

    // Layout Options
    showQuickStats: false,
    showTechnicalHighlights: true,
    showImpactSection: true,
  },

  cleartrend: {
    backRoute: '/experience/skyline',
    backLabel: 'Back to Skyline Experience',
    companyKey: 'skyline',
    title: 'ClearTrend',
    description: 'ClearTrend is an investment research application. I worked on image management for its website.',
    technologies: PROJECT_DETAILS.cleartrend.technologies,
    quickStats: [
      { label: 'Year', value: '2018', icon: 'heroCalendarDays' },
      { label: 'Industry', value: 'Finance', icon: 'heroChartBar' },
      { label: 'Role', value: 'Software Engineer', icon: 'heroCodeBracket' },
    ],
    overview: {
      title: 'Reusable image controls',
      content:
        'I built React components for uploading and deleting images across the site. The front end used Redux for state management, and the website ran on ASP.NET Core 2.1.',
    },
    features: [],
    showQuickStats: true,
    showTechnicalHighlights: true,
    showImpactSection: false,
  },

  'express-scripts': {
    ...PROJECT_DETAILS['express-scripts'],
    backRoute: '/experience/skyline',
    backLabel: 'Back to Skyline Experience',
    companyKey: 'skyline',
    title: 'Express Scripts',
    quickStats: [
      { label: 'Started', value: 'Nov 2018', icon: 'heroCalendarDays' },
      { label: 'Role', value: 'Software Engineer', icon: 'heroCodeBracket' },
    ],
    overview: {
      title: 'Updating the rebate applications',
      content:
        'I migrated screens from AngularJS to Angular 8 and worked on the C# APIs behind them using ASP.NET and .NET Core 3.1. The rebate systems used both SQL Server and Teradata.',
    },
    features: [],
    technicalDetails: [
      {
        title: 'Data transfers and reports',
        content:
          'I redesigned SQL Server Integration Services (SSIS) packages to move and transform rebate data. I updated the reports in SQL Server Reporting Services (SSRS) to reflect those changes.',
      },
      {
        title: 'Database releases',
        content:
          'I used SQL Server Data Tools to package schema changes as DACPAC files and built Jenkins pipelines to deploy them.',
      },
    ],
    showQuickStats: true,
    showTechnicalHighlights: true,
    showImpactSection: false,
  },

  'jj-keller': {
    ...PROJECT_DETAILS['jj-keller'],
    backRoute: '/experience/skyline',
    backLabel: 'Back to Skyline Experience',
    companyKey: 'skyline',
    title: 'J.J. Keller',
    quickStats: [
      { label: 'Dates', value: 'Oct 2017–Mar 2018', icon: 'heroCalendarDays' },
      { label: 'Role', value: 'Software Engineer', icon: 'heroCodeBracket' },
    ],
    overview: {
      title: 'An electronic logbook for drivers',
      content:
        'I worked on the iOS app in Objective-C. I added a way to display errors from the electronic logging device and record them for audits. I also built a license agreement screen that highlighted the current section as the driver scrolled.',
    },
    features: [],
    technicalDetails: [
      {
        title: 'Keeping driving records in sync',
        content:
          'The app stored records in SQLite on the device and synchronized them with SQL Server through a REST API. I also tuned stored procedures and indexes on the server.',
      },
    ],
    showQuickStats: true,
    showTechnicalHighlights: true,
    showImpactSection: false,
  },

  'mile-of-music': {
    ...PROJECT_DETAILS['mile-of-music'],
    backRoute: '/experience/skyline',
    backLabel: 'Back to Skyline Experience',
    companyKey: 'skyline',
    title: 'Mile of Music',
    quickStats: [
      { label: 'Dates', value: 'Mar–Aug 2018', icon: 'heroCalendarDays' },
      { label: 'Role', value: 'Software Engineer', icon: 'heroCodeBracket' },
    ],
    overview: {
      title: 'Music and festival updates',
      content:
        'I fixed bugs in the Xamarin app and integrated the Xamarin Media Manager plugin so festivalgoers could play music in the app. I connected the Facebook, Twitter and Instagram feeds through an ASP.NET Web API running on .NET Framework in Azure.',
    },
    features: [],
    showQuickStats: true,
    showTechnicalHighlights: true,
    showImpactSection: false,
  },

  'network-health': {
    ...PROJECT_DETAILS['network-health'],
    backRoute: '/experience/skyline',
    backLabel: 'Back to Skyline Experience',
    companyKey: 'skyline',
    title: 'Network Health',
    quickStats: [
      { label: 'Dates', value: 'Aug–Oct 2018', icon: 'heroCalendarDays' },
      { label: 'Role', value: 'Software Engineer', icon: 'heroCodeBracket' },
    ],
    overview: {
      title: 'Choosing a health plan',
      content:
        'Visitors could compare coverage, check whether a doctor was in a plan’s network and submit requests through online forms. I built these pages using ASP.NET Core 2.1 MVC and Cascade CMS.',
    },
    features: [],
    technicalDetails: [
      {
        title: 'The website API',
        content:
          'I built an ASP.NET Core Web API that used Entity Framework Core 2.1 to query SQL Server 2016. I documented the endpoints with Swagger UI and wrote tests with xUnit.',
      },
    ],
    showQuickStats: true,
    showTechnicalHighlights: true,
    showImpactSection: false,
  },
};

// Helper function to get project configuration
export function getProjectConfiguration(projectKey: string): ProjectDetailConfig | null {
  return PROJECT_CONFIGURATIONS[projectKey] || null;
}
