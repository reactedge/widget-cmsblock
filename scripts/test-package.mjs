import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { checkNpmPackage } from "../../../packages/widget-build/shared-resources/widget-preset/testNpmPackage.mjs";
import { WebsiteJsonLd, WidgetComponent } from "../dist/npm/ssr.js";

const id = checkNpmPackage({ css: true });
const rendered = new Set();
for (const file of readdirSync("public", { withFileTypes: true })) {
    if (!file.isFile() || !file.name.endsWith(".json") || file.name === "reactedge-runtime.json") continue;
    const contract = JSON.parse(readFileSync(`public/${file.name}`, "utf8"));
    const { blockId, initialContent: { title } } = contract.data.structured;
    rendered.add(blockId);
    const html = renderToStaticMarkup(createElement(WidgetComponent, { contract }));
    assert.ok(html.includes(`reactedge-${id}`));
    assert.ok(html.includes(`<h2>${title}</h2>`));
    assert.doesNotMatch(html, /<pre>|<button|<textarea|<input/);
}

assert.ok(rendered.size >= 2, "Expected two distinct structured blocks");

const runtime = JSON.parse(readFileSync("public/reactedge-runtime.json", "utf8"));
const bootstrap = { record: {
    id: "news_7", templateId: "editorial",
    layoutId: "image-above",
    published: { html: "<p>Open Saturday</p>", css: "", revision: 1, status: "approved" },
} };
const draft = {
    settings: { colour: "#1f2937" },
    integration: { requires: ["cmsblockApi"] },
    data: { blockId: bootstrap.record.id, title: "News & events", source: { format: "html", content: "<b>Draft</b>" } },
};
const render = options => renderToStaticMarkup(createElement(WidgetComponent, { contract: draft, ...options }));
const preview = render();
assert.match(preview, /News &amp; events/);
assert.match(preview, /&lt;b&gt;Draft&lt;\/b&gt;/);
assert.doesNotMatch(preview, /<b>|<button|<textarea|<input|contenteditable/i);
assert.doesNotMatch(render({ runtime }), /News|Draft/);
assert.doesNotMatch(render({ bootstrap: { record: null } }), /News|Draft/);
const published = render({ bootstrap });
assert.match(published, /<p>Open Saturday<\/p>/);
assert.doesNotMatch(published, /News|Draft/);

const website = JSON.parse(readFileSync("examples/website.json", "utf8"));
const renderWebsite = (contract, siteUrl = "https://florist.reactedge.net") =>
    renderToStaticMarkup(createElement(WebsiteJsonLd, { contract, siteUrl }));
const readWebsite = contract => {
    const markup = renderWebsite(contract);
    const match = markup.match(/^<script type="application\/ld\+json">([^<]+)<\/script>$/);
    assert.ok(match, "Expected exactly one JSON-LD script without a visible wrapper");
    return JSON.parse(match[1]);
};
const block = website.data.structured;
assert.deepEqual(readWebsite(website), {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://florist.reactedge.net/#website",
    url: "https://florist.reactedge.net/",
    ...block.initialContent,
});
for (const url of ["javascript:alert(1)", "https://user@example.com", "https://example.com/contact"]) {
    assert.throws(() => renderWebsite(website, url), /site origin/);
}
block.initialContent.name = "</script><script>alert(1)</script>";
assert.equal(readWebsite(website).name, block.initialContent.name);
block.initialContent.name = " ";
assert.throws(() => renderWebsite(website));
block.initialContent.name = "Example";
block.templateId = "story";
assert.throws(() => renderWebsite(website), /website template/);
block.templateId = "website";
block.fields.push({ key: "url", label: "Override", type: "text" });
block.initialContent.url = "https://other.example";
assert.throws(() => renderWebsite(website));
