import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
const shell = await readFile('index.html', 'utf8');
await mkdir('dist', { recursive: true });
await cp('assets', 'dist/assets', { recursive: true });
for (const route of ['', 'professor', 'painel', 'quiz', 'relatorio']) {
  const folder = 'dist/' + route;
  await mkdir(folder, { recursive: true });
  await writeFile(folder + '/index.html', shell);
}
