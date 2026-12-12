// npm run guides: write the guide pages and sitemap into public/.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { guideFiles } from './guide-pages';

for (const [file, html] of Object.entries(guideFiles())) {
  const target = join(process.cwd(), 'public', file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html);
  console.log('wrote public/' + file);
}
