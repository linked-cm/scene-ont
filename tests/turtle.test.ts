import {readFileSync} from 'node:fs';
import {SCENE_ONTOLOGY_TTL} from '../src/turtle';

describe('src/turtle.ts', () => {
  it('matches src/data/scene.ttl byte-for-byte', () => {
    const disk = readFileSync(new URL('../src/data/scene.ttl', import.meta.url), 'utf8');
    expect(SCENE_ONTOLOGY_TTL).toBe(disk);
  });
});
