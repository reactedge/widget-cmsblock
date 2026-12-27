# CMS Block publishing

Start the CMS Block API and the widget from the platform root in separate terminals.

```sh
npm --prefix widgets-api/cmsblock start
npm --prefix widgets/cmsblock run dev
```

The local runtime points at the CMS Block API on port 4191. Open a single block
on the widget dev server, normally http://localhost:5173.

| Block ID | Source | Editor | Published SSR |
| --- | --- | --- | --- |
| `florist-banner` | `public/florist-banner.json` | `/?contract=florist-banner` | `/ssr?contract=florist-banner` |
| `florist-region` | `public/florist-region.json` | `/?contract=florist-region` | `/ssr?contract=florist-region` |
| `demo` | `public/demo.json` | `/?contract=demo` | `/ssr?contract=demo` |

The banner is the default at `/` and `/ssr`. Both routes still accept
`?contract=banner` and `?contract=region`. For platform compatibility,
`public/default.json` is a relative symlink to `florist-banner.json`.

The editor and SSR read `?contract=name` from `public/name.json`. The filename
selects a contract. Its block ID identifies the saved record. Use
`data.structured.blockId` for structured fields or `data.blockId` for the
original editor. Older contracts without an ID use `runtime.context.blockId`,
falling back to `demo`. IDs contain 1–80 letters, digits, hyphens or underscores
and start with a letter or digit. The API accepts new IDs without registration.
Each contract supplies initial content only until the first API save.
The banner image path must resolve on the host or be replaced with an HTTPS URL.
The region supports a collection of links.

Each CTA has its own **CSS class** field. Enter a single class such as
`cmsblock-cta-order` without a leading dot. Use the prefix `cmsblock-cta-`
followed by up to 50 lowercase letters, digits, hyphens or underscores, starting
with a letter or digit. Leave it empty to use a positional class such as
`cmsblock-cta-1` or `cmsblock-cta-2`. Use a named class to keep the same CSS
selector when a link changes position. Publish a new revision to update existing HTML.

1. Choose **Edit**, change the fields and select **Save source**.
2. Select **Prepare manual draft** for a review without AI. **Generate draft with AI**
   explicitly requests the configured generator.
3. Review the rendered HTML. Save any manual HTML changes with **Save HTML**.
4. Choose **Approve and publish** to update **View** and the published SSR URL.
   **Reject draft** returns to the editor and preserves the last publication.

The dev server's `/ssr` route uses the widget's real server renderer and requests
only the selected block's published revision. Before approval the page is empty.
Reload it after publication. A subsequent source save or pending review leaves
that page unchanged. A contract-only package preview shows the initial fields
as HTML without making an API request.

The API stores each block in its own file. Data from the previous browser-only
experiment stays in that browser and is not imported. Use the service locally
or behind authenticated access.

## Checks

- Run `npm run build` and `npm run test:package` in the widget.
- Run `TSX_TSCONFIG_PATH=tsconfig.app.json node --import tsx --test tests/*.test.ts` in the widget.
- Run `mise run widget-test -- cmsblock` from the platform root.
