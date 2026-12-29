/**
 * This package names no app, person or unreleased store. The names this test refuses are
 * kept only as SHA-256 prefixes of their normalised words, so the test names nothing either.
 * Every tracked file of this package is read: sources, tests, fixtures, docs.
 */
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

const FORBIDDEN = new Set([
  'c7098721bcde92bb', // an app's name, two words
  'eb8e23da87dcc9fe', // the same, one word
  'c9737c94c14d48cb', // that app's chrome prefix, two words
  'a086b145b938a51f', // that app's shape prefix
  'fe21de13df31431c', // a person
  '63c5d687c64d4894', // a person
  '64330525d6aaf3cb', // an unreleased store
  '784a2ddf5d4d61b6', // an unreleased tool
  '351bd78f69b45c07', // an app's feature, two words
  '0cdaabe6f310b26a', // the host package's name, two words
]);

const hash = (text: string) => createHash('sha256').update(text).digest('hex').slice(0, 16);
const words = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

function tracked(dir: string): string[] {
  return execFileSync('git', ['ls-files'], {cwd: dir, encoding: 'utf8'})
    .split('\n')
    .filter(Boolean)
    .map((f) => join(dir, f));
}

function hitsIn(text: string, forbidden: ReadonlySet<string>): string[] {
  const w = words(text);
  const hits: string[] = [];
  for (let i = 0; i < w.length; i++) {
    if (forbidden.has(hash(w[i]))) hits.push(w[i]);
    if (i + 1 < w.length && forbidden.has(hash(w[i] + ' ' + w[i + 1]))) hits.push(w[i] + ' ' + w[i + 1]);
  }
  return hits;
}

describe('no app, person or unreleased store is named', () => {
  it('in this package', () => {
    const dir = new URL('../', import.meta.url).pathname;
    const files = tracked(dir);
    expect(files.length).toBeGreaterThan(0);
    const hits = files.flatMap((file) => hitsIn(readFileSync(file, 'utf8'), FORBIDDEN).map((h) => `${file}: "${h}"`));
    expect(hits).toEqual([]);
  });

  it('control: a refused name is found, one word or two, whatever its case, accents or punctuation', () => {
    const control = new Set([hash('lorem ipsum'), hash('dolor')]);
    expect(hitsIn('See Lorem-Ipsum and DOLÖR here.', control)).toEqual(['lorem ipsum', 'dolor']);
    expect(hitsIn('Nothing to see.', control)).toEqual([]);
  });
});
