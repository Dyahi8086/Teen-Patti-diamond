import { cp, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const root = process.cwd();
const out = new URL('../www/', import.meta.url);
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const copy = async (from, to = from) => {
  const src = new URL('../' + from, import.meta.url);
  if (!existsSync(src)) throw new Error('Required app file missing: ' + from);
  await cp(src, new URL('../www/' + to, import.meta.url), { recursive: true });
};

// Native app opens directly into the existing seven-game lobby.
await copy('app.html', 'index.html');
for (const file of ['app.html', 'login.html', 'lobby.html', 'game.html', 'manifest.json', 'sw.js', 'supabase-config.js']) {
  await copy(file);
}
await copy('assets');
console.log('Prepared bundled Teen Patti Diamond app files in www/.');
