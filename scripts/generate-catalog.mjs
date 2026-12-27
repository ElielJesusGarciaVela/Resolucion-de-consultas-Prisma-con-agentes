import { writeFileSync } from 'node:fs';
import { publicCatalog } from '../server/exercises.ts';

writeFileSync(new URL('../src/app/exercise-catalog.json', import.meta.url), `${JSON.stringify(publicCatalog, null, 2)}\n`);
