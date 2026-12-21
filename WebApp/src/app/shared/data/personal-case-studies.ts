import type { TrackedRepoName } from './github-metrics-lookup';
import { PERSONAL_PROJECT_META, type PersonalCaseStudySlug, type PersonalProjectMeta } from './personal-project-meta';
import {
  HOME_MANAGER_CONTRIBUTIONS,
  NIXPKGS_CONTRIBUTIONS,
  NIXVIM_CONTRIBUTIONS,
  WAYBAR_CONTRIBUTIONS,
} from './selected-pull-requests';

export { PERSONAL_CASE_STUDY_SLUGS, type PersonalCaseStudySlug } from './personal-project-meta';

export interface PersonalCaseStudy extends PersonalProjectMeta {
  readonly title: string;
  readonly description: string;
  readonly repositoryUrl: string;
  readonly facts: readonly { readonly label: string; readonly value: string }[];
  readonly overview: string;
  readonly sections: readonly { readonly title: string; readonly items: readonly string[] }[];
  readonly contributions?: {
    readonly slug: string;
    readonly repo: TrackedRepoName;
    readonly pullRequests: readonly {
      readonly number: number;
      readonly title: string;
      readonly mergedAt: string;
      readonly impact: string;
    }[];
  };
}

const khanelinixSupportedPlatforms = [
  'macOS with nix-darwin integration.',
  'NixOS with custom system configurations.',
  'Windows Subsystem for Linux (WSL).',
] as const;

const khanelivimAiFeatures = [
  'GitHub Copilot integration for intelligent code completion.',
  'Claude Code integration for advanced AI-powered development.',
  'Avante completion engine with multiple AI providers.',
  'Blink completion for fast and context-aware suggestions.',
] as const;

const khanelivimLanguageSupport = [
  'Language Server Protocol (LSP) for diverse language ecosystems.',
  'Advanced Rust workflows through rust-analyzer.',
  'TypeScript and JavaScript with comprehensive tooling.',
  'Java development with eclipse.jdt.ls.',
  'Nix language support with nil and associated helper tools.',
  'Go, Python, C++, and many additional language integrations.',
] as const;

export const PERSONAL_CASE_STUDIES = {
  'home-manager': {
    ...PERSONAL_PROJECT_META['home-manager'],
    title: 'Home Manager',
    description:
      'Community-maintained user environment management with Nix modules, focused on reproducible shell, activation, and application configuration workflows.',
    repositoryUrl: `https://github.com/${HOME_MANAGER_CONTRIBUTIONS.slug}`,
    facts: [
      { label: 'Role', value: 'Open Source Maintainer' },
      { label: 'Repository Type', value: 'User Environments' },
      { label: 'Focus', value: 'Activation and CI' },
    ],
    overview:
      'Home Manager is a declarative system for user environments built on Nix modules. It lets users reproduce their shell, app, and service settings consistently across machines with reviewable, versioned configuration definitions.',
    sections: [
      {
        title: 'Contributions and Focus Areas',
        items: [
          'Added and expanded modules for daily workflow support, including desktop tooling integrations and advanced SSH/authorization behavior.',
          'Hardened option handling for edge cases (syncthing, podman, and quote-safe settings) to reduce fragile user environments.',
          'Expanded support for system activation workflows and release-channel updates, including nix-darwin and stable-branch maintenance.',
          'Improved module customization for browsers and Wayland-related setup through PR-backed option work.',
          'Improved reproducibility by reducing drift in startup and activation behavior for complex user environments.',
          'Added practical migration support for legacy configs and contributed maintainer-level review coordination.',
        ],
      },
      {
        title: 'Operational Themes',
        items: [
          'Activation Stability: Reduced brittle startup behavior in mixed shell and service environments through targeted module fixes.',
          'Migration Paths: Added compatibility patterns and explicit migration guidance for legacy configuration formats.',
          'Module Ergonomics: Improved module integration for browser, networking, and desktop-facing options.',
          'CI and Review Throughput: Split CI and improved module test execution to make high-volume review cycles quicker and more reliable.',
        ],
      },
      {
        title: 'Impact and Community',
        items: [
          'Reduced configuration breakage and made setups safer for users with legacy + mixed desktop configurations.',
          'Increased adoption of Home Manager in complex shells/workflow setups by improving module ergonomics.',
          'Improved reliability for cross-platform activation and package-manager workflows.',
          'Raised PR quality through maintainer-level review and module-shaping contributions.',
        ],
      },
    ],
    contributions: HOME_MANAGER_CONTRIBUTIONS,
  },
  nixvim: {
    ...PERSONAL_PROJECT_META.nixvim,
    title: 'Nixvim',
    description:
      'Nixvim is an open-source Neovim distribution in Nix form. I focus on contributor tooling, plugin module reliability, and onboarding patterns that keep editor setups reproducible.',
    repositoryUrl: `https://github.com/${NIXVIM_CONTRIBUTIONS.slug}`,
    facts: [
      { label: 'Contributor Role', value: 'Active Maintainer' },
      { label: 'Project Scope', value: 'Neovim Configuration' },
      { label: 'Focus', value: 'Plugin tooling' },
    ],
    overview:
      'Nixvim is a Neovim distribution built entirely in Nix modules. It lets you describe editor behavior in reproducible, portable expressions so a configuration remains predictable across machines and upgrades.',
    sections: [
      {
        title: 'Contributions and Achievements',
        items: [
          'Built and stabilized Nixvim plugin/module coverage by adding production-ready plugin modules for AI and LSP workflows.',
          'Strengthened runtime reliability by preserving LSP event scope and loading wrapped configs via VIMINIT.',
          'Standardized plugin authoring by reusing a shared plugin scaffold template in the contributor workflow.',
          'Expanded integrations for AI-assisted tooling through dedicated codecompanion and codex modules.',
          'Added modules for high-friction editor utilities like neotab, sioyek-highlights, and lsp-progress.',
          'Improved contributor confidence for plugin onboarding via explicit contributing and plugin testing guidance.',
        ],
      },
      {
        title: 'Module Tracks I Drove',
        items: [
          'AI Tooling Modules: Added and tuned plugin modules for codecompanion and codex patterns with reliable enablement paths.',
          'Plugin Scaffolding: Standardized module entry points and metadata so new plugin modules can ship with safer defaults.',
          'Contributor Workflow: Added maintainer metadata, PR routing automation, and contributor guidance to reduce review friction.',
          'Startup Reliability: Improved wrapped configuration loading and module scope behavior in core output generation paths.',
        ],
      },
      {
        title: 'Impact and Community',
        items: [
          'Delivered plugin modules that reduce manual Lua setup and keep editor configuration reproducible.',
          'Improved LSP startup reliability and reduced configuration brittleness for complex language-server setups.',
          'Streamlined AI workflow onboarding through reusable plugin/module contribution patterns.',
          'Expanded the ecosystem footprint by adding high-utility modules used in day-to-day Neovim workflows.',
        ],
      },
    ],
    contributions: NIXVIM_CONTRIBUTIONS,
  },
  nixpkgs: {
    ...PERSONAL_PROJECT_META.nixpkgs,
    title: 'Nixpkgs Maintenance',
    description:
      'High-volume open-source package maintenance across Nixpkgs, focused on updater workflows, metadata quality, Darwin compatibility, and editor/tooling ecosystems.',
    repositoryUrl: `https://github.com/${NIXPKGS_CONTRIBUTIONS.slug}`,
    facts: [
      { label: 'Repository Scale', value: '80k+' },
      { label: 'Specialty', value: 'Darwin' },
      { label: 'Active Since', value: 'May 2023' },
    ],
    overview:
      'Nixpkgs is the largest, most up-to-date package repository for the Nix package manager and NixOS Linux distribution. The repository serves as the central hub for packages in the Nix ecosystem, with reproducible builds across platforms and a large contributor review process.',
    sections: [
      {
        title: 'Contributions and Specialization',
        items: [
          'Maintained high-volume package updates across luaPackages, vimPlugins, yaziPlugins, and related ecosystems.',
          'Added and stabilized package metadata workflows, including changelog and updater integration for reproducible maintenance.',
          'Automated maintenance throughput with commit-splitting and updater-helper patterns for large-scale dependency refreshes.',
          'Contributed package quality improvements for Darwin/macOS-adjacent packages and tooling with user-facing impact.',
          'Added requested packages and updates to keep toolchains current for editor and terminal workflows.',
          'Contributed to broad ecosystem health by strengthening package metadata consistency and maintenance ergonomics.',
        ],
      },
      {
        title: 'Impact and Scale',
        items: [
          'Improved package refresh cycles for high-velocity ecosystems used by language tooling and editors.',
          'Strengthened package hygiene with standardized license and changelog metadata updates.',
          'Contributed to reproducible multi-platform builds through consistent package definitions and metadata updates.',
        ],
      },
      {
        title: 'Darwin Platform Specialization',
        items: [
          'macOS Compatibility: Ensuring packages work correctly across macOS versions and architectures.',
          'Platform-Specific Builds: Managing Darwin-specific build processes and dependency behavior.',
          'Cross-Platform Testing: Validating package behavior across Linux and macOS systems.',
          'Community Support: Helping users and maintainers keep package installation and configuration reliable.',
        ],
      },
    ],
    contributions: NIXPKGS_CONTRIBUTIONS,
  },
  waybar: {
    ...PERSONAL_PROJECT_META.waybar,
    title: 'Waybar Contributions',
    description:
      'Sustained C++ contributions to Waybar, the highly customizable Wayland status bar, focused on Hyprland and niri compositor support, the shared module framework, and runtime stability.',
    repositoryUrl: `https://github.com/${WAYBAR_CONTRIBUTIONS.slug}`,
    facts: [
      { label: 'Language', value: 'C++' },
      { label: 'Specialty', value: 'Hyprland' },
      { label: 'Active Since', value: 'Aug 2023' },
    ],
    overview:
      'Waybar is a highly customizable status bar for Wayland compositors, written in C++ with GTK. It is widely used across Hyprland, Sway, niri, and other Wayland desktops, with a module system that surfaces system state and an active contributor review process.',
    sections: [
      {
        title: 'Contributions and Specialization',
        items: [
          'Extended compositor support across the Hyprland and niri modules, including workspace handling, urgent state, and socket-backed event flows.',
          'Added features at the shared AModule base, such as a cursor configuration option, that affect interaction behavior across modules.',
          'Hardened runtime behavior by bounding SafeSignal queue growth under burst load and handling empty Hyprland socket responses.',
          'Improved configuration ergonomics, including standardizing persistent_workspaces to kebab-case persistent-workspaces.',
          'Invested in project health: reorganized tests, bootstrapped Hyprland module testing, and maintained the Nix build, formatting, and CI workflows.',
        ],
      },
      {
        title: 'Impact and Scale',
        items: [
          'Improved reliability of the Hyprland and niri integrations relied on by Wayland desktop users.',
          'Reduced memory and stability risks in core utilities under high-frequency signal load.',
          'Strengthened maintainability through test organization, clang/treefmt formatting, and a healthy Nix build.',
        ],
      },
      {
        title: 'Where I Focus',
        items: [
          'Hyprland & niri: Workspace handling, urgent state, and socket-backed event integration for modern Wayland compositors.',
          'Module Framework: Enhancements at the shared AModule base that ripple across every module.',
          'Stability & Performance: Bounded queues, defensive socket handling, and crash-resistance fixes under real-world load.',
          'Project Health: Test organization, clang/treefmt formatting, and reproducible Nix builds and CI.',
        ],
      },
    ],
    contributions: WAYBAR_CONTRIBUTIONS,
  },
  khanelinix: {
    ...PERSONAL_PROJECT_META.khanelinix,
    title: 'Khanelinix',
    description:
      'A personal Nix system that unifies workstation and user environment management across macOS, NixOS, and WSL with explicit modular boundaries.',
    repositoryUrl: 'https://github.com/khaneliman/khanelinix',
    facts: [
      { label: 'Platforms', value: `${khanelinixSupportedPlatforms.length}` },
      { label: 'Configuration Scope', value: 'System + User' },
      { label: 'Primary Domain', value: 'Infrastructure' },
      { label: 'Started', value: 'March 2023' },
    ],
    overview:
      'Khanelinix is a personal Nix-based system for reproducible cross-platform environments. It coordinates system and user configuration using Nix flakes and modular composition patterns across macOS, NixOS, and WSL. Home Manager keeps my desktop, terminal, and dotfiles consistent across those systems.',
    sections: [
      {
        title: 'Key Features',
        items: [
          'Modular system configuration across macOS, NixOS, and Windows Subsystem for Linux (WSL).',
          'Comprehensive Home Manager configurations for reproducible user environments.',
          'Custom Neovim configuration integration (Khanelivim).',
          'Secret management with sops-nix for secure configuration.',
          'Continuous integration and caching support with Cachix.',
          'Organization through flake-parts for modular maintainability.',
        ],
      },
      {
        title: 'Technical Architecture',
        items: [
          'Advanced declarative system configuration with Nix flakes.',
          'Cross-platform consistency across Linux/macOS/WSL boundaries.',
          'Custom library functions extending nixpkgs and system behavior.',
          'Reproducible development environment setup for day-to-day workflows.',
          'Modern desktop configurations using Hyprland and Wayland.',
        ],
      },
      { title: 'Supported Platforms', items: khanelinixSupportedPlatforms },
      {
        title: 'Practical Impact',
        items: [
          'Kept configurations portable across Linux/macOS/WSL for smoother workstation resets and lower setup overhead.',
          'Encapsulated secret handling and activation behavior into reproducible modules.',
          'Reduced system drift by expressing environment setup as composable, reviewable code.',
        ],
      },
    ],
  },
  khanelivim: {
    ...PERSONAL_PROJECT_META.khanelivim,
    title: 'Khanelivim',
    description:
      'A declarative Neovim setup built with Nixvim, combining AI-assisted completion, LSP coverage, and curated plugin architecture for a repeatable developer workflow.',
    repositoryUrl: 'https://github.com/khaneliman/khanelivim',
    facts: [
      { label: 'Language Areas', value: `${khanelivimLanguageSupport.length}+` },
      { label: 'AI Integrations', value: `${khanelivimAiFeatures.length}` },
      { label: 'Started', value: 'March 2023' },
    ],
    overview:
      'Khanelivim is a full Neovim distribution defined in Nixvim with strict reproducibility. It combines AI-assisted coding, language tooling, and curated plugins into a dependable workbench I can run consistently across environments.',
    sections: [
      { title: 'AI-Powered Development Features', items: khanelivimAiFeatures },
      { title: 'Language & Protocol Coverage', items: khanelivimLanguageSupport },
      {
        title: 'Development Experience',
        items: [
          'Fuzzy finding with Telescope for files, symbols, and text.',
          'Git workflow support with LazyGit and Gitsigns.',
          'Debugging and test execution with nvim-dap and related integrations.',
          'File-manager and explorer workflows with Yazi and Neo-tree.',
          'Theming, statusline, and interface ergonomics for long coding sessions.',
        ],
      },
      {
        title: 'Technical Highlights',
        items: [
          'Fully declarative configuration using Nix and Nixvim.',
          'Reproducible setup across machines with stable startup behavior.',
          'Modular plugin architecture for fast customization and reuse.',
          'High-density tooling for navigation, search, and context switching.',
        ],
      },
    ],
  },
} as const satisfies Record<PersonalCaseStudySlug, PersonalCaseStudy>;

export function getPersonalCaseStudy(slug: PersonalCaseStudySlug): PersonalCaseStudy {
  const study = PERSONAL_CASE_STUDIES[slug];
  if (!study) {
    throw new Error(`No personal case study configuration for '${String(slug)}'`);
  }
  return study;
}
