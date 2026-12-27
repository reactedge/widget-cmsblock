import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { checkNpmPackage } from "../../../packages/widget-build/shared-resources/widget-preset/testNpmPackage.mjs";
import { WidgetComponent } from "../dist/npm/ssr.js";

const id = checkNpmPackage({ css: true });
const contract = JSON.parse(readFileSync("public/default.json", "utf8"));
const runtime = {};
const bootstrap = { record: {
    id: contract.data.blockId,
    templateId: "editorial",
    layoutId: "image-above",
    published: { html: "<p>Open Saturday</p>", css: "", revision: 1, status: "approved" },
} };
const html = renderToStaticMarkup(createElement(WidgetComponent, { contract, runtime, bootstrap }));
assert.ok(html.includes(`reactedge-${id}`));
assert.ok(html.includes("Open Saturday"));

const other = { ...contract, data: { ...contract.data, blockId: "region" } };
const mismatch = renderToStaticMarkup(createElement(WidgetComponent, { contract: other, runtime, bootstrap }));
assert.ok(!mismatch.includes("Open Saturday"));
bootstrap.record.id = "region";
bootstrap.record.published.html = '<p onclick="alert(1)">Region</p><script>unsafe()</script>';
const region = renderToStaticMarkup(createElement(WidgetComponent, { contract: other, runtime, bootstrap }));
assert.ok(region.includes("<p>Region</p>"));
assert.doesNotMatch(region, /onclick|<script/);

const publications = { publishedById: {
    "home-banner": { ...bootstrap.record.published, html: "<p>Welcome</p>" },
    region: bootstrap.record.published,
} };
const banner = renderToStaticMarkup(createElement(WidgetComponent, { contract, runtime, bootstrap: publications }));
assert.match(banner, /<p>Welcome<\/p>/);
assert.doesNotMatch(banner, /Region/);
