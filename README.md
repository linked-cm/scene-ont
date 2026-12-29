# @linked.cm/scene-ont

The vocabulary of 3D scene effects for Linked apps (`https://linked.cm/ont/scene/`, prefix `scene:`).

One ontology, no shapes, no runtime. It defines the classes and properties for declared scene effects, effect frames, peer rules, fixed prop values, editable settings, sub-effects, ready looks, look entries, and the shared offscreen sample scene.

Shapes, shipped effect declarations, and pure declaration readers live in `@linked.cm/scene`.

The vocabulary names no app, no person, and no internal tool or store.

## Develop

```sh
npm install
npx linked generate-ontology   # after changing src/data/scene.ttl
npm run generate:turtle        # writes src/turtle.ts
npm run build
npm test
npm run check:pack && npm run check:boundaries
```
