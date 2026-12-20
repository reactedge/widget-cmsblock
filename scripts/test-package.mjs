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
    templateId: "editorial",
    layoutId: "image-above",
    published: { html: "<p>Open Saturday</p>", css: "", revision: 1, status: "approved" },
} };
const html = renderToStaticMarkup(createElement(WidgetComponent, { contract, runtime, bootstrap }));
assert.ok(html.includes(`reactedge-${id}`));
assert.ok(html.includes("Open Saturday"));
