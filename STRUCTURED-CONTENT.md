# Structured content experiment

Run from the ReactEdge platform checkout:

```sh
npm --prefix widgets/cmsblock run dev
```

Open the Vite URL with `?structured=1` to see both editors. The ordinary
development URL and API-backed AI workflow are unchanged.

The two contracts in public/structured-story.json and public/structured-delivery.json
are based on the florist case study's Story.tsx and Information.tsx front card.
CMSBlock only reads field descriptors and content. Text, multiline fields and
collections are supported; image paths, alt text and link destinations are
ordinary content strings. No HTML is generated or executed and no image is
fetched. The published JSON is the boundary for a future host component.

Each template has fields, initialContent, blockId and templateId. The latter
two identify its local draft/published record. The original content is revision
0. Save persists a draft; publish copies a saved draft into a new revision.
Discard restores the saved draft. No generation or API request is made by the
structured editor.

This is a browser-local contract experiment, not a production CMS. Content
is not shared across browsers or devices, and clearing site data resets the
experiment. Concurrent editors are not coordinated. The existing CMS API
only accepts /cmsblock/blocks/demo and publishes HTML/CSS; it cannot yet
persist independent structured blocks, and it has no authentication. Do not
expose it publicly. A future adapter must provide authenticated server storage
and validate content against the host's schema; hosts must validate image and
link URLs before rendering. The florist application and RegionMap are untouched.
The delivery fixture contains editorial front-card information only.

Checks:
- `npm run build` and `npm run test:package` in the widget.
- `TSX_TSCONFIG_PATH=tsconfig.app.json node --import tsx --test tests/config.test.ts tests/structured-content.test.ts`
- `mise run widget-test -- cmsblock` from the platform root.
