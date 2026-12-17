import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PersonalCaseStudy, PersonalCaseStudyShellComponent } from '../shared/personal-case-study-shell.component';

const aiFeatures = [
  'GitHub Copilot integration for intelligent code completion.',
  'Claude Code integration for advanced AI-powered development.',
  'Avante completion engine with multiple AI providers.',
  'Blink completion for fast and context-aware suggestions.',
];
const languageSupport = [
  'Language Server Protocol (LSP) for diverse language ecosystems.',
  'Advanced Rust workflows through rust-analyzer.',
  'TypeScript and JavaScript with comprehensive tooling.',
  'Java development with eclipse.jdt.ls.',
  'Nix language support with nil and associated helper tools.',
  'Go, Python, C++, and many additional language integrations.',
];

@Component({
  selector: 'app-khanelivim',
  imports: [PersonalCaseStudyShellComponent],
  template: '<app-personal-case-study-shell [study]="study" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KhanelivimComponent {
  protected readonly study: PersonalCaseStudy = {
    title: 'Khanelivim',
    description:
      'A declarative Neovim setup built with Nixvim, combining AI-assisted completion, LSP coverage, and curated plugin architecture for a repeatable developer workflow.',
    repositoryUrl: 'https://github.com/khaneliman/khanelivim',
    technologies: [
      'Nix',
      'Nixvim',
      'Neovim',
      'LSP',
      'GitHub Copilot',
      'Claude Code',
      'Avante',
      'Blink',
      'Telescope',
      'TreeSitter',
      'nvim-dap',
    ],
    facts: [
      { label: 'Language Areas', value: `${languageSupport.length}+` },
      { label: 'AI Integrations', value: `${aiFeatures.length}` },
      { label: 'Started', value: 'March 2023' },
    ],
    overview:
      'Khanelivim is a full Neovim distribution defined in Nixvim with strict reproducibility. It combines AI-assisted coding, language tooling, and curated plugins into a dependable workbench I can run consistently across environments.',
    sections: [
      { title: 'AI-Powered Development Features', items: aiFeatures },
      { title: 'Language & Protocol Coverage', items: languageSupport },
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
  };
}
