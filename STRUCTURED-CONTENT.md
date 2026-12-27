# Structured content experiment

Run the development server from the ReactEdge platform checkout.

```sh
npm --prefix widgets/cmsblock run dev
```

Open the Vite URL to edit the banner. Append `?contract=region` to edit the region.

| Local URL path | Contract | Block ID |
| --- | --- | --- |
| `/` or `/?contract=banner` | `public/default.json` | `florist-banner` |
| `/?contract=region` | `public/region.json` | `florist-region` |

Save your draft before navigating to the other contract. Each page loads one
widget instance. Unrecognised contract names fall back to the banner.
Both supplied contracts use browser storage. The development page loads runtime
configuration only for contracts that list `cmsblockApi` in `integration.requires`.

The contracts are based on the florist case study's Story.tsx and Information.tsx front card.
CMSBlock only reads field descriptors and content. Text, multiline fields and
HTML source, grouped objects and collections are supported. The banner has an
image object, eyebrow, title, HTML content and one CTA link; the region has an
eyebrow, title, HTML content and a collection of CTA links. No HTML is generated or executed and no image is
fetched. The published JSON is the boundary for a future host component.

Each template has fields, initialContent, blockId and templateId. The block IDs
are florist-banner and florist-region. The ID identifies its local draft/published record.
The changed experimental contracts use a new local storage namespace; prior local
drafts are not migrated. The original content is revision
0. Save persists a draft; publish copies a saved draft into a new revision.
Discard restores the saved draft. No generation or API request is made by the
structured editor.

This is a browser-local contract experiment, not a production CMS. Content
is not shared across browsers or devices, and clearing site data resets the
experiment. Concurrent editors are not coordinated. The existing CMS API
uses a configurable runtime context.blockId (default demo) when paired with the
API identifier refactoring. The legacy API publishes HTML/CSS; it cannot yet
persist the new structured JSON records, and it has no authentication. Do not
expose it publicly. A future adapter must provide authenticated server storage
and validate content against the host's schema; hosts must validate image and
link URLs before rendering. The florist application and RegionMap are untouched.
The delivery fixture contains editorial front-card information and its existing
contact CTA. The View map/View list control and all map behavior remain host-owned.

Checks:
- `npm run build` and `npm run test:package` in the widget.
- `TSX_TSCONFIG_PATH=tsconfig.app.json node --import tsx --test tests/config.test.ts tests/structured-content.test.ts`
- `mise run widget-test -- cmsblock` from the platform root.
