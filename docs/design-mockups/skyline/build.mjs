// Run with Bun after installing WebApp dependencies. No server or production build required.
import { resolve } from 'node:path';
const root = resolve(import.meta.dir, '../../..');
const app = resolve(root, 'WebApp/src/app');
const load = (name) => import(Bun.resolveSync(name, app));

// Read the component data at build time so Angular isn't shipped in the standalone preview.
await load('@angular/compiler');
const { NowComponent } = await load('./now/now.component.ts');
const { AboutComponent } = await load('./personal/about/about.component.ts');
const { ResumeComponent } = await load('./personal/resume/resume.component.ts');
const { HomeComponent } = await load('./home/home.component.ts');
const { CommandPaletteService } = await load('./shared/services/command-palette.service.ts');
const { SOCIAL_PROFILES } = await load('./core/services/social-links.service.ts');
const { professionalCards } = await load('./projects/catalogue/catalogue.ts');
const { resolveCaseStudy } = await load('./projects/professional/case-study.ts');
const cases = {};
for (const company of new Set(professionalCards.map((card) => card.id.split('/')[0]))) {
  const routes = await load('./projects/professional/' + company + '/' + company + '.routes.ts');
  const key = company.toUpperCase().replaceAll('-', '_') + '_ROUTES';
  for (const { path, data } of routes[key]) {
    if (data?.project) cases['/projects/professional/' + company + '/' + path] = resolveCaseStudy(data);
  }
}
for (const card of professionalCards) {
  if (!cases[card.route]) throw new Error('Missing case study for ' + card.route);
}
const resume = new ResumeComponent();
const about = new AboutComponent();
const home = new HomeComponent();
const icons = await load('@ng-icons/heroicons/outline');
const names = [
  'MagnifyingGlass',
  'CommandLine',
  'ArrowRight',
  'ArrowLeft',
  'ArrowUpRight',
  'XMark',
  'Sun',
  'Moon',
  'Bars3',
  'DocumentText',
  'CodeBracket',
  'ChevronRight',
  'Clipboard',
  'ArrowPath',
  'Square3Stack3d',
];
const data = {
  icons: Object.fromEntries(names.map((name) => [name, icons['hero' + name]])),
  now: new NowComponent(),
  cases,
  profile: about.profile,
  principles: about.principles,
  companies: resume.allCompanies,
  featured: home.selectedProjects,
  resumeProjects: resume.featuredProjects,
  skills: {
    Proficient: resume.proficientTechnologies,
    Learned: resume.learnedTechnologies,
    Interested: resume.interestedTechnologies,
  },
  commands: new CommandPaletteService().buildIndex(),
  social: SOCIAL_PROFILES.links,
};
const local = (name) => Bun.file(resolve(import.meta.dir, name));
const result = await Bun.build({
  entrypoints: [resolve(import.meta.dir, 'portfolio.js')],
  format: 'iife',
  target: 'browser',
  minify: true,
});
if (!result.success) throw new AggregateError(result.logs);
const logos = await local('../night-shift/index.html').text();
const licenses = await Promise.all(['../quest/OFL.txt', '../night-shift/OFL.txt'].map((path) => local(path).text()));
const localStyles = await local('style.css').text();
let html = (await local('template.html').text())
  .replace('<!--icons-->', () => logos.match(/<svg style="display: none"[\s\S]*?<\/svg>/)[0])
  .replace('/*styles*/', () => localStyles)
  .replace('/*data*/', () => JSON.stringify(data).replaceAll('<', '\\u003c'))
  .replace('</head>', () => '<!--\n' + licenses.join('\n').replace(/-{2,}/g, '') + '\n--></head>');
const script = await result.outputs[0].text();
html = html.replace('/*bundle*/', () => script.replaceAll('</script', '<\\/script'));
for (const [, path] of [...html.matchAll(/asset\(([^)]+)\)/g)]) {
  const file = local(path);
  html = html.replaceAll(
    'asset(' + path + ')',
    'data:' + file.type + ';base64,' + Buffer.from(await file.arrayBuffer()).toString('base64'),
  );
}
const output = resolve(root, 'output/playwright/skyline/portfolio.html');
await Bun.write(output, html);
console.log(output);
