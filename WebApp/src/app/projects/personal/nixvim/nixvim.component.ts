import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NIXVIM_CONTRIBUTIONS } from '../../../shared/data/selected-pull-requests';
import { PersonalCaseStudy, PersonalCaseStudyShellComponent } from '../shared/personal-case-study-shell.component';

@Component({
  selector: 'app-nixvim',
  imports: [PersonalCaseStudyShellComponent],
  template: '<app-personal-case-study-shell [study]="study" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NixvimComponent {
  protected readonly study: PersonalCaseStudy = {
    title: 'Nixvim',
    description:
      'Nixvim is an open-source Neovim distribution in Nix form. I focus on contributor tooling, plugin module reliability, and onboarding patterns that keep editor setups reproducible.',
    repositoryUrl: `https://github.com/${NIXVIM_CONTRIBUTIONS.slug}`,
    technologies: ['Nix', 'Neovim', 'Lua', 'Nix Modules', 'GitHub Actions'],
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
  };
}
