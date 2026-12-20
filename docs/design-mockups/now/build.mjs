// bun docs/design-mockups/now/build.mjs with WebApp dependencies installed.
import { resolve } from 'node:path';

const root = resolve(import.meta.dir, '../../..');
const app = resolve(root, 'WebApp/src/app');
const load = (name) => import(Bun.resolveSync(name, app));
const file = (name) => Bun.file(resolve(import.meta.dir, name));

await load('@angular/compiler');
const { NowComponent } = await load('./now/now.component.ts');
const { SITE_URL } = await load('./shared/data/site.ts');
const { focusItems, exploring, shipped, githubProfileUrl } = new NowComponent();
const highlights = {};
for (const [route, component] of [
  ['nixpkgs', 'NixpkgsComponent'],
  ['home-manager', 'HomeManagerComponent'],
  ['nixvim', 'NixvimComponent'],
  ['waybar', 'WaybarComponent'],
]) {
  const module = await load('./projects/personal/' + route + '/' + route + '.component.ts');
  const { repositoryUrl, contributions } = new module[component]().study;
  for (const { number, impact } of contributions.pullRequests) {
    highlights[repositoryUrl + '/pull/' + number] = impact;
  }
}
const icons = { ...(await load('@ng-icons/heroicons/outline')), ...(await load('@ng-icons/simple-icons')) };
const names = [
  'simpleNixos',
  'simpleNeovim',
  'simpleGithub',
  'heroHome',
  'heroBars3BottomLeft',
  'heroCodeBracket',
  'heroArrowUpRight',
  'heroArrowDown',
  'heroChevronLeft',
  'heroChevronRight',
  'heroMagnifyingGlass',
  'heroSparkles',
  'heroArrowPath',
  'heroXMark',
  'heroPlus',
  'heroMinus',
  'heroMap',
  'heroCube',
  'heroTag',
  'heroWindow',
  'heroArrowRight',
];
const context = {
  site: SITE_URL,
  githubProfileUrl,
  focusItems,
  exploring,
  highlights,
  releases: shipped.filter((entry) => entry.href.includes('/releases/')),
  icons: Object.fromEntries(names.map((name) => [name, icons[name].replace('role="img"', 'aria-hidden="true"')])),
};

const bundle = await Bun.build({
  entrypoints: [resolve(import.meta.dir, 'main.js')],
  format: 'iife',
  target: 'browser',
  minify: true,
});
if (!bundle.success) throw new AggregateError(bundle.logs);

const assets = '../../../WebApp/src/';
const licenses = await file(assets + 'assets/font-licenses.txt').text();
let css = await file('style.css').text();
for (const [, font] of css.matchAll(/url\(([\w-]+\.woff2)\)/g)) {
  const data = Buffer.from(await file(assets + 'fonts/' + font).arrayBuffer());
  css = css.replaceAll(font, 'data:font/woff2;base64,' + data.toString('base64'));
}

const script = await bundle.outputs[0].text();
const html = (await file('template.html').text())
  .replace('/*styles*/', () => css)
  .replace('/*context*/', () => JSON.stringify(context).replaceAll('<', '\\u003c'))
  .replace('/*script*/', () => script.replaceAll('</script', '<\\/script'))
  .replace('</head>', () => '<!--\n' + licenses.replace(/-{2,}/g, '') + '\n--></head>');

const output = resolve(root, 'output/playwright/now-atlas/index.html');
await Bun.write(output, html);
console.log(output);
