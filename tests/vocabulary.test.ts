import {readFileSync} from 'node:fs';
import {Parser, Store} from 'n3';
import * as scene from '../src/ontologies/scene';

const NS = 'https://linked.cm/ont/scene/';
const RDF = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#';
const RDFS = 'http://www.w3.org/2000/01/rdf-schema#';

const turtle = readFileSync(new URL('../src/data/scene.ttl', import.meta.url), 'utf8');
const store = new Store(new Parser().parse(turtle));

describe('the scene ontology', () => {
  it('defines every class and property under https://linked.cm/ont/scene/ with a label and plain definition', () => {
    const terms = [
      ...store.getSubjects(RDF + 'type', RDFS + 'Class', null),
      ...store.getSubjects(RDF + 'type', RDF + 'Property', null),
    ].map((t) => t.value);
    expect(terms.length).toBe(48);
    for (const iri of terms) {
      expect(iri.startsWith(NS), iri).toBe(true);
      const local = iri.slice(NS.length);
      expect(store.getObjects(iri, RDFS + 'label', null).length, iri).toBeGreaterThanOrEqual(1);
      expect(store.getObjects(iri, RDFS + 'comment', null).length, iri).toBeGreaterThanOrEqual(1);
      expect((scene as Record<string, {id: string}>)[local]?.id, local).toBe(iri);
    }
  });

  it('contains no shapes or non-scene prefixes', () => {
    expect(turtle).not.toContain('sh:NodeShape');
    for (const q of store.getQuads(null, null, null, null)) {
      if (q.predicate.value.startsWith('http://www.w3.org/1999/02/22-rdf-syntax-ns#') || q.predicate.value.startsWith('http://www.w3.org/2000/01/rdf-schema#') || q.predicate.value.startsWith('http://purl.org/vocab/vann/')) continue;
      expect(q.predicate.value.startsWith(NS), q.predicate.value).toBe(true);
    }
  });
});
