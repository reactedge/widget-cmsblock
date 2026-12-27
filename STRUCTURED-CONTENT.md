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
| `florist-banner` | `public/default.json` | `/` or `/?contract=banner` | `/ssr` |
| `florist-region` | `public/region.json` | `/?contract=region` | `/ssr?contract=region` |
| `demo` | Original editor defaults | `/?contract=demo` | `/ssr?contract=demo` |

The contract's structured block ID takes precedence over the runtime context.
For the original editor the runtime context selects the block, defaulting to
`demo`. Each contract supplies initial content only until the first API save.
The banner image path must resolve on the host or be replaced with an HTTPS URL.
The region supports a collection of links.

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
