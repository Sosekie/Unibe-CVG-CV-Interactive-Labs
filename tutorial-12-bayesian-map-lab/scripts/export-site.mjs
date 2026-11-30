import { cp, mkdir, rm } from 'node:fs/promises';

await rm('out', { recursive: true, force: true });
await cp('dist', 'out', { recursive: true });
await mkdir('out/materials', { recursive: true });
for (const filename of ['tutorial_12.pdf', 'tutorial_12_solution.pdf']) {
  await cp(`materials/${filename}`, `out/materials/${filename}`);
}
