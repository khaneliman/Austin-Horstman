export interface PersonalProjectMeta {
  readonly routeTitle: string;
  readonly routeDescription: string;
  readonly technologies: readonly string[];
}

export const PERSONAL_PROJECT_META = {
  'home-manager': {
    routeTitle: 'Home Manager',
    routeDescription: 'Austin Horstman’s work on Home Manager.',
    technologies: ['Nix', 'Home Manager', 'NixOS', 'Shell', 'GitHub Actions', 'Documentation'],
  },
  nixvim: {
    routeTitle: 'Nixvim',
    routeDescription: 'Austin Horstman’s work on Nixvim.',
    technologies: ['Nix', 'Neovim', 'Lua', 'Nix Modules', 'GitHub Actions'],
  },
  nixpkgs: {
    routeTitle: 'Nixpkgs',
    routeDescription: 'Austin Horstman’s work on Nixpkgs.',
    technologies: ['Nix', 'NixOS', 'Darwin/macOS', 'Package Management', 'Shell', 'CI/CD'],
  },
  waybar: {
    routeTitle: 'Waybar',
    routeDescription: 'Austin Horstman’s work on Waybar.',
    technologies: ['C++', 'GTK', 'Wayland', 'Hyprland', 'Meson', 'CI/CD'],
  },
  khanelinix: {
    routeTitle: 'Khanelinix',
    routeDescription: 'Austin Horstman’s work on Khanelinix.',
    technologies: [
      'Nix',
      'NixOS',
      'Nix-Darwin',
      'WSL',
      'Home Manager',
      'Flake Parts',
      'Hyprland',
      'Wayland',
      'sops-nix',
      'Cachix',
    ],
  },
  khanelivim: {
    routeTitle: 'Khanelivim',
    routeDescription: 'Austin Horstman’s work on Khanelivim.',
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
  },
} as const satisfies Record<string, PersonalProjectMeta>;

export type PersonalCaseStudySlug = keyof typeof PERSONAL_PROJECT_META;

export const PERSONAL_CASE_STUDY_SLUGS = Object.keys(PERSONAL_PROJECT_META) as PersonalCaseStudySlug[];
