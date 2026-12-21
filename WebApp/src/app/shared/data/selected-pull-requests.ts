export const NIXPKGS_CONTRIBUTIONS = {
  slug: 'NixOS/nixpkgs',
  repo: 'Nixpkgs',
  pullRequests: [
    {
      number: 352277,
      title: 'neovim-require-check-hook: auto discover modules to require',
      mergedAt: '2024-12-03',
      impact: 'High-discussion infrastructure PR that improved automated validation for Neovim plugin packaging.',
    },
    {
      number: 370445,
      title: 'treewide: unpin apple-sdk_11',
      mergedAt: '2025-01-03',
      impact: 'Treewide Darwin maintenance that moved packages away from older Apple SDK assumptions.',
    },
    {
      number: 396196,
      title: 'yaziPlugins: init',
      mergedAt: '2025-04-10',
      impact: 'Introduced a new plugin packaging area for the Yazi ecosystem.',
    },
    {
      number: 510468,
      title: 'nixpkgs-plugin-update: prefer release tags by default',
      mergedAt: '2026-04-19',
      impact: 'Improved update quality by preferring release artifacts over arbitrary source snapshots.',
    },
    {
      number: 405955,
      title:
        'pluginupdate.py: GITHUB_API_TOKEN -> GITHUB_TOKEN; nvim-treesitter/update.py: source from nurr; vimPlugins.nvim-treesitter: update grammars',
      mergedAt: '2025-05-18',
      impact:
        'Touched updater authentication and nvim-treesitter grammar maintenance, both active contributor workflows.',
    },
    {
      number: 513747,
      title: 'vimPluginsUpdater: generate plugin licenses',
      mergedAt: '2026-04-27',
      impact: 'Added license generation to reduce metadata drift across plugin updates.',
    },
    {
      number: 352621,
      title: 'yabai: refactor new sdk pattern; switch to apple-sdk_15; 7.1.4 -> 7.1.5',
      mergedAt: '2024-11-04',
      impact: 'High-engagement Darwin package work around newer Apple SDK packaging patterns.',
    },
    {
      number: 520106,
      title: 'yaziPlugins: support finalAttrs pattern; yazi{Plugins}: add meta.changelog',
      mergedAt: '2026-05-14',
      impact: 'Improved package structure and changelog metadata for the Yazi plugin set.',
    },
  ],
} as const;

export const HOME_MANAGER_CONTRIBUTIONS = {
  slug: 'nix-community/home-manager',
  repo: 'Home Manager',
  pullRequests: [
    {
      number: 8006,
      title: 'git: break out integrations into separate modules; rfc42 settings migration',
      mergedAt: '2025-10-19',
      impact: 'Broad Git module restructuring and migration work for RFC 42-style settings.',
    },
    {
      number: 7391,
      title: 'ci: split tests into chunks',
      mergedAt: '2025-07-28',
      impact: 'High-engagement CI scalability work for a large module test suite.',
    },
    {
      number: 7304,
      title: 'treewide: implement auto importing for programs/service modules',
      mergedAt: '2025-06-23',
      impact: 'Treewide contributor-workflow improvement that reduced manual module wiring.',
    },
    {
      number: 6664,
      title: 'treewide: zsh initExtra -> initContent',
      mergedAt: '2025-03-22',
      impact: 'Heavily discussed treewide option migration for shell initialization behavior.',
    },
    {
      number: 5341,
      title: 'lib/generators.nix: init toHyprconf generator',
      mergedAt: '2024-04-29',
      impact: 'Added shared generator infrastructure used by Hyprland-adjacent configuration modules.',
    },
    {
      number: 9331,
      title: 'ssh: add RFC 42 settings option',
      mergedAt: '2026-05-18',
      impact: 'Modernized SSH configuration toward structured settings with active review discussion.',
    },
    {
      number: 7399,
      title:
        'mkFirefoxModule: set NoDefaultBookmarks when bookmarks are enabled; librewolf: allow bookmark configuration',
      mergedAt: '2025-07-06',
      impact: 'High-discussion browser module behavior work with user-visible configuration effects.',
    },
    {
      number: 7561,
      title: 'zsh: fix regressions on env var handling; deprecate relative path usage; add news entry',
      mergedAt: '2025-07-28',
      impact: 'Regression fix and deprecation work around common shell environment handling.',
    },
  ],
} as const;

export const NIXVIM_CONTRIBUTIONS = {
  slug: 'nix-community/nixvim',
  repo: 'Nixvim',
  pullRequests: [
    {
      number: 2602,
      title: 'mkNeovimPlugin: add lazyLoad with lz-n support',
      mergedAt: '2024-12-10',
      impact: 'Added lazy-loading support to the shared plugin abstraction used across Nixvim modules.',
    },
    {
      number: 2626,
      title: 'flake-modules/new-plugin: init',
      mergedAt: '2024-12-15',
      impact: 'Introduced contributor tooling for scaffolding new plugin modules.',
    },
    {
      number: 3302,
      title:
        'flake-modules/new-plugin: tweak template; support normalizing package name automatically; add maintainer support; dry run support',
      mergedAt: '2025-05-08',
      impact: 'Expanded plugin scaffolding into a practical maintainer workflow with dry-run support.',
    },
    {
      number: 3525,
      title: 'all-maintainers.nix: init; flake/dev/generate-all-maintainers: init',
      mergedAt: '2025-07-08',
      impact: 'Added maintainer metadata generation for ownership and review routing.',
    },
    {
      number: 3542,
      title: 'ci: add tag-maintainers workflow',
      mergedAt: '2025-07-09',
      impact: 'Added CI automation to route reviews to relevant maintainers.',
    },
    {
      number: 2283,
      title: 'treewide: iconsPackage -> plugins enabled',
      mergedAt: '2024-09-22',
      impact: 'Treewide option behavior change with high review activity across plugin modules.',
    },
    {
      number: 4084,
      title: 'plugins/treesitter: support new api',
      mergedAt: '2025-12-19',
      impact: 'Updated Treesitter integration for upstream API changes in a core editor feature.',
    },
    {
      number: 4333,
      title: 'modules/output: load wrapped config via VIMINIT',
      mergedAt: '2026-05-24',
      impact: 'Fixed wrapped configuration loading in the generated Neovim output path.',
    },
  ],
} as const;

export const WAYBAR_CONTRIBUTIONS = {
  slug: 'Alexays/Waybar',
  repo: 'Waybar',
  pullRequests: [
    {
      number: 3398,
      title: 'AModule: Cursor config option',
      mergedAt: '2024-07-17',
      impact:
        'High-discussion change adding a cursor configuration option at the shared AModule base, affecting pointer behavior across modules.',
    },
    {
      number: 4890,
      title: 'fix(util): bound SafeSignal queue growth under burst load',
      mergedAt: '2026-03-01',
      impact: 'Bounded SafeSignal queue growth to prevent unbounded memory use under burst signal load.',
    },
    {
      number: 4834,
      title: 'feat(niri): niri depends on socket',
      mergedAt: '2026-02-23',
      impact: 'Wired the niri module to its socket dependency for reliable event handling on the niri compositor.',
    },
    {
      number: 2486,
      title: 'feat: hyprland workspaces add sort-by',
      mergedAt: '2023-09-11',
      impact: 'Added configurable workspace sort ordering to the Hyprland module.',
    },
    {
      number: 3389,
      title: 'modules/hyprland/backend: handle empty socket response',
      mergedAt: '2024-06-28',
      impact: 'Hardened the Hyprland backend against empty socket responses.',
    },
    {
      number: 2429,
      title: 'Hyprland urgent class support',
      mergedAt: '2023-08-24',
      impact: 'Added urgent-window class support to the Hyprland workspaces module.',
    },
    {
      number: 3345,
      title: 'Organize tests and start Hyprland testing',
      mergedAt: '2024-06-10',
      impact: 'Reorganized the test suite and bootstrapped Hyprland module testing.',
    },
    {
      number: 2468,
      title: 'deprecate persistent_workspaces in favor of persistent-workspaces',
      mergedAt: '2023-09-11',
      impact: 'Standardized workspace configuration naming to kebab-case while keeping the prior key working.',
    },
  ],
} as const;
