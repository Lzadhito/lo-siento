import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Runs against a previous `npm run build`; skipped when there is no dist/.
const dist = join(process.cwd(), 'dist');
const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

describe.skipIf(!existsSync(dist))('built output', () => {
  it('contains no exercise media', () => {
    const media = walk(dist).filter((f) => /\.(gif|mp4|webm|webp|jpe?g)$/i.test(f));
    expect(media).toEqual([]);
  });
});
