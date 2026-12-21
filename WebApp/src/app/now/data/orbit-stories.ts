import {
  HOME_MANAGER_CONTRIBUTIONS,
  NIXPKGS_CONTRIBUTIONS,
  NIXVIM_CONTRIBUTIONS,
  WAYBAR_CONTRIBUTIONS,
} from '../../shared/data/selected-pull-requests';

export const studies = [NIXPKGS_CONTRIBUTIONS, HOME_MANAGER_CONTRIBUTIONS, NIXVIM_CONTRIBUTIONS, WAYBAR_CONTRIBUTIONS];

export interface OrbitStory {
  repo: string;
  number: number;
  title: string;
  text: string;
  label?: string;
  color?: string;
  icon?: string;
  route?: string;
  related?: number;
}

export const orbitStories: readonly OrbitStory[] = [
  {
    repo: NIXPKGS_CONTRIBUTIONS.slug,
    color: '#69d4ff',
    icon: 'simpleNixos',
    number: 396196,
    label: 'Yazi plugin packages',
    title: 'Packaging Yazi plugins for Nix',
    text: 'I started the yaziPlugins package set in Nixpkgs, pairing the file manager with compatible versions of its plugins.',
    route: 'nixpkgs',
  },
  {
    repo: HOME_MANAGER_CONTRIBUTIONS.slug,
    color: '#ff95cc',
    icon: 'heroHome',
    number: 10236,
    label: 'Home Manager 26.11',
    title: 'Home Manager 26.11 goes stable',
    text: 'I updated the defaults, examples and tests for 26.11, then switched the release branch to one Nixpkgs channel for Linux and macOS.',
    route: 'home-manager',
    related: 10241,
  },
  {
    repo: NIXVIM_CONTRIBUTIONS.slug,
    color: '#67f4c4',
    icon: 'simpleNeovim',
    number: 2602,
    label: 'Lazy loading in Nixvim',
    title: 'Load Neovim plugins on demand',
    text: 'I added lazy loading to Nixvim’s shared plugin builder. A plugin can now wait for the event that needs it instead of loading at startup.',
    route: 'nixvim',
  },
  {
    repo: WAYBAR_CONTRIBUTIONS.slug,
    color: '#ffd178',
    icon: 'heroBars3BottomLeft',
    number: 4890,
    label: 'Waybar queue limits',
    title: 'A hard limit on Waybar’s event queue',
    text: 'When workers outpaced the main loop, events could pile up indefinitely. I capped the queue, dropped the oldest events first and added a regression test.',
    route: 'waybar',
  },
  {
    repo: 'FelixKratz/SketchyBar',
    color: '#c5a1ff',
    icon: 'heroCodeBracket',
    number: 901,
    label: 'SketchyBar graph direction',
    title: 'Keep graph history facing the right way',
    text: 'Moving a graph across SketchyBar could reverse its history. I added a setting to choose which edge gets new samples, while keeping the old default.',
    related: 904,
  },
  {
    repo: 'DNLHC/glance.nvim',
    number: 107,
    title: 'Keep a new split from disappearing',
    text: 'Glance could close a new Neovim window before it finished opening. I moved cleanup to the next event loop turn and kept focus in the new split.',
  },
  {
    repo: 'ChrisTitusTech/ArchTitus',
    number: 191,
    title: 'A keyboard menu for the Arch installer',
    text: 'I replaced free-form input with numbered choices. You can pick a disk, filesystem, time zone or keymap and confirm it with Enter.',
  },
  {
    repo: 'khaneliman/neotest-nix',
    number: 21,
    label: 'Test discovery limits',
    title: 'Keep test discovery from reading huge files',
    text: 'Just looking for tests could read an entire Nix file into memory. I capped source classification at 512 KiB and handled files that grow during a read.',
  },
  {
    repo: 'nix-community/nh',
    number: 239,
    title: 'Which systems can run this package?',
    text: 'I added supported platforms to the search results in nh, so I can check compatibility without opening the package definition.',
  },
  {
    repo: 'nvim-neotest/neotest',
    number: 612,
    title: 'One less dependency for Neovim tests',
    text: 'I replaced Plenary’s path and file type helpers with native Neovim APIs. Neotest no longer needs Plenary at runtime, while its own test suite can still use it.',
  },
  {
    repo: 'nix-darwin/nix-darwin',
    number: 1555,
    title: 'Configure macOS log rotation in Nix',
    text: 'I added a module that generates newsyslog configuration files for macOS. I tested it against the logs from my own nh-clean service.',
  },
];
