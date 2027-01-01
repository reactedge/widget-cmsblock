# @reactedge/cmsblock

Allow content editors to create, style, review and publish responsive website content blocks using AI-assisted generation and human approval.

Import `Widget` from `@reactedge/cmsblock` for browser mounting. For server rendering, import `WidgetComponent` from `@reactedge/cmsblock/ssr` and pass `contract, runtime, bootstrap` as props.

## WebSite JSON-LD · server only

Use the [website contract](https://github.com/reactedge/widget-cmsblock/blob/main/examples/website.json)
as a separate block. Copy it into the host's contract directory and set the site's
name, description and language. Render once on the homepage with the public origin.

```tsx
import { WebsiteJsonLd } from "@reactedge/cmsblock/ssr";
import website from "./reactedge/contracts/cmsblock/website.json";
import { getSiteUrl } from "@/lib/site-config";

<WebsiteJsonLd contract={website} siteUrl={getSiteUrl()} />
```

The example uses the florist host's URL helper. Supply your own origin elsewhere.
The renderer reads only the local structured contract. It does not fetch API revisions,
mount a client widget or require CSS. The template ID must be `website`.
Declare a plain text name and optionally description and inLanguage in fields and
initialContent. Invalid contracts or origins throw during rendering. The renderer
owns the schema type, context, URL and identifier.
