import { spawn } from 'node:child_process';
import { mkdtemp, readFile, writeFile, mkdir, rm, access } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { delimiter } from 'node:path';

const port = Number(process.env.SMOKE_PORT ?? 4173);
if (!Number.isInteger(port) || port < 1024 || port > 65535)
  throw new Error('SMOKE_PORT must be an unprivileged TCP port');
const nginx = process.env.NGINX_BIN ?? 'nginx';
const executable = nginx.includes('/')
  ? resolve(nginx)
  : await (async () => {
      for (const directory of (process.env.PATH ?? '').split(delimiter)) {
        const candidate = resolve(directory, nginx);
        try {
          await access(candidate);
          return candidate;
        } catch {
          // Candidate not accessible; try the next PATH directory.
        }
      }
      throw new Error('Install nginx or set NGINX_BIN');
    })();
const mimeCandidates = [
  process.env.NGINX_MIME_TYPES,
  '/etc/nginx/mime.types',
  resolve(dirname(executable), '../conf/mime.types'),
].filter(Boolean);
let mime;
for (const candidate of mimeCandidates) {
  try {
    await access(candidate);
    mime = candidate;
    break;
  } catch {
    // Candidate not accessible; try the next mime.types path.
  }
}
if (!mime) throw new Error('Set NGINX_MIME_TYPES to the nginx mime.types file');
await access(resolve('dist/web-app/browser/index.html'));
await mkdir('tmp', { recursive: true });
const scratch = await mkdtemp(resolve('tmp/production-smoke-'));
const quote = (value) => '"' + value.replaceAll('\\', '\\\\').replaceAll('"', '\\"') + '"';
const replaceOrThrow = (source, pattern, replacement, label) => {
  const updated = source.replace(pattern, replacement);
  if (updated === source) {
    throw new Error(`Expected nginx.conf to match ${label}`);
  }
  return updated;
};
let config = await readFile('nginx.conf', 'utf8');
config = replaceOrThrow(
  config,
  /\bhttp\s*\{/,
  'http {\n    access_log ' + quote(resolve(scratch, 'access.log')) + ';',
  'http block'
);
config = replaceOrThrow(config, /\/tmp\/nginx\.pid/, quote(resolve(scratch, 'nginx.pid')), 'pid path');
config = replaceOrThrow(config, /\/etc\/nginx\/mime\.types/, quote(mime), 'mime.types path');
const securityHeaders = resolve('nginx-security-headers.conf');
await access(securityHeaders);
config = config.replaceAll('/etc/nginx/security-headers.conf', quote(securityHeaders));
if (!config.includes(quote(securityHeaders))) {
  throw new Error('Expected nginx.conf to include /etc/nginx/security-headers.conf');
}
config = replaceOrThrow(config, /\/usr\/share\/nginx\/html/, quote(resolve('dist/web-app/browser')), 'document root');
config = replaceOrThrow(config, /\blisten\s+8080;/, 'listen       127.0.0.1:' + port + ';', 'listen directive');
config = config.replaceAll(/\/tmp\/([a-z]+_temp)/g, (_, name) => quote(resolve(scratch, name)));
const configPath = resolve(scratch, 'nginx.conf');
await writeFile(configPath, config);
const child = spawn(executable, ['-p', scratch + '/', '-c', configPath, '-e', 'stderr', '-g', 'daemon off;'], {
  stdio: 'inherit',
});
let stopping = false;
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    stopping = true;
    child.kill('SIGTERM');
  });
}
child.on('error', async (error) => {
  console.error(error);
  await rm(scratch, { recursive: true, force: true });
  process.exitCode = 1;
});
child.on('exit', async (code) => {
  await rm(scratch, { recursive: true, force: true });
  process.exitCode = stopping ? 0 : (code ?? 1);
});
