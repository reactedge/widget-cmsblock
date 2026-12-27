import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { checkNpmPackage } from "../../../packages/widget-build/shared-resources/widget-preset/testNpmPackage.mjs";
import { WidgetComponent } from "../dist/npm/ssr.js";

const id = checkNpmPackage({ css: true });
for (const [file, title] of [["banner", "Your local Bristol florist"], ["region", "Flowers within 24 hours"]]) {
    const contract = JSON.parse(readFileSync(`public/${file}.json`, "utf8"));
    const html = renderToStaticMarkup(createElement(WidgetComponent, { contract }));
    assert.ok(html.includes(`reactedge-${id}`));
    assert.ok(html.includes(`<h2>${title}</h2>`));
    assert.doesNotMatch(html, /<pre>|<button|<textarea|<input/);
}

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
