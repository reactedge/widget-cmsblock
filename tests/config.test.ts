import { loadContract } from "./contracts.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { readPreviewConfig, readWidgetConfig } from "../src/bootstrap/config/Config.ts";
import { buildBootstrap, renderHtml } from "../src/bootstrap/ssr/render.tsx";
import type { CmsBlockRecord } from "../src/services/cmsblock/CmsBlockApi.ts";

const contract = {
    data: { blockId: "news_7", title: "News & events" },
    settings: { colour: "#234" },
    integration: { requires: ["cmsblockApi"] },
};
const cmsblockApi = { api: "https://cms.example.test/api" };
const context = { storeCode: "uk", sku: "ABC", category: "garden" };
const runtime = { integrations: { cmsblockApi }, context };
const source = { format: "html", content: "<b>Draft</b>" } as const;
const draft = { ...contract, data: { ...contract.data, source } };

test("both readers freeze schema defaults and the browser exposes only the CMS service and supported context", () => {
    const preview = readPreviewConfig(contract);
    const browser = readWidgetConfig(contract, {
        context: { ...context, unrelated: "ignored" },
        integrations: { cmsblockApi, unrelated: {} },
    });
    assert.ok(Object.isFrozen(preview) && Object.isFrozen(browser));
    assert.deepEqual(preview, {
        ...contract,
        data: { ...contract.data, templateId: "editorial", source: { format: "text", content: "" } },
    });
    assert.deepEqual(browser, { ...preview, runtime: { ...context, blockId: contract.data.blockId }, integrations: { cmsblockApi } });
});

test("both readers validate the title and require exactly one CMS service declaration", () => {
    const declarations = [undefined, [], ["other"], ["cmsblockApi", "cmsblockApi"]];
    const invalid = declarations.map(requires => ({ ...contract, integration: { requires } }));
    for (const input of [...invalid, { ...contract, integration: undefined }, { ...contract, data: { title: "" } }]) {
        assert.throws(() => readPreviewConfig(input));
        assert.throws(() => readWidgetConfig(input, runtime));
    }
});

test("browser configuration requires an HTTP or HTTPS CMS service and store context", () => {
    for (const invalid of [undefined, {}, { storeCode: "uk" }, { sku: "ABC" }]) {
        assert.throws(() => readWidgetConfig(contract, { ...runtime, context: invalid }));
    }
    assert.throws(() => readWidgetConfig(contract, { context, integrations: {} }));
    for (const api of [undefined, "", "/api", "ftp://cms.example.test"]) {
        assert.throws(() => readWidgetConfig(contract, { context, integrations: { cmsblockApi: { api } } }));
    }
    const local = { api: "http://localhost:4180" };
    const browser = readWidgetConfig(contract, { context, integrations: { cmsblockApi: local } });
    assert.deepEqual(browser.integrations.cmsblockApi, local);
});

test("contract-only SSR renders the title and escapes authored HTML without editor controls", () => {
    const html = renderHtml(draft);
    assert.match(html, /News &amp; events/);
    assert.match(html, /&lt;b&gt;Draft&lt;\/b&gt;/);
    assert.doesNotMatch(html, /<b>|<button|<textarea|<input|contenteditable|data-cmsblock-published/i);
});

test("hosted SSR suppresses drafts until a published revision is available", () => {
    const record: CmsBlockRecord = {
        id: contract.data.blockId, revision: 2, source, templateId: "editorial", layoutId: "image-above",
        pending: { html: "<p>Pending</p>", css: "", revision: 2, status: "inreview" },
        published: null,
    };
    for (const html of [renderHtml(draft, runtime), renderHtml(draft, undefined, { record: null }),
        renderHtml(draft, runtime, { record })]) {
        assert.doesNotMatch(html, /News|Draft|Pending|data-cmsblock-published/);
    }
    record.published = { html: "<p>Approved</p>", css: "", revision: 1, status: "approved" };
    const published = renderHtml(draft, runtime, { record });
    assert.match(published, /<p>Approved<\/p>/);
    assert.doesNotMatch(published, /News|Draft|Pending/);
});

test("Banner and region use the CMS service and render contract previews as HTML", () => {
    for (const name of ["banner", "region"] as const) {
        const input = loadContract(name);
        const preview = readPreviewConfig(input);
        assert.ok(preview.data.structured);
        assert.deepEqual(preview.integration.requires, ["cmsblockApi"]);
        assert.equal(readWidgetConfig(input, runtime).runtime.blockId, preview.data.structured.blockId);
        const html = renderHtml(input);
        assert.match(html, /<h2>(Your local Bristol florist|Flowers within 24 hours)<\/h2>/);
        assert.match(html, /<a [^>]*href="\/contact"/);
        const suffix = name === "banner" ? "contact" : "postcode";
        assert.ok(html.includes(`class="cmsblock-cta-${suffix}"`));
        assert.doesNotMatch(html, /<pre>|initialContent/);
        assert.doesNotMatch(html, /<button|<textarea|<input/);
        assert.doesNotMatch(renderHtml(input, runtime), /<article|<pre>/);
        assert.throws(() => readPreviewConfig({ ...input, integration: { requires: [] } }));
        const invalid = { ...input, data: { ...input.data, structured: { ...input.data.structured, initialContent: {} } } };
        assert.throws(() => readPreviewConfig(invalid));
    }
});

test("Configured block identifiers are preserved and unsafe values are rejected", () => {
    const unbound = { ...contract, data: { title: "Unbound" } };
    const named = readWidgetConfig(unbound, { ...runtime, context: { ...context, blockId: "runtime_7" } });
    assert.equal(named.runtime.blockId, "runtime_7");
    assert.throws(() => readWidgetConfig(unbound, runtime));
    assert.throws(() => readWidgetConfig(contract, { ...runtime, context: { ...context, blockId: "../other" } }));
});

test("SSR fetches published HTML and selects only the contract's approved revision", async () => {
    const original = globalThis.fetch;
    const calls: string[] = [];
    globalThis.fetch = async url => {
        const path = new URL(String(url)).pathname;
        calls.push(path);
        assert.match(path, /\/published$/);
        const id = path.split("/").at(-2);
        return Response.json({
            html: `<p onclick="bad()">Approved ${id}</p><script>bad()</script>`,
            status: "approved", revision: 1, templateId: "feature", layoutId: "image-right",
        });
    };
    try {
        const input = loadContract("region");
        for (const id of ["9New_block-21", input.data.structured.blockId]) {
            input.data.structured.blockId = id;
            calls.length = 0;
            const selected = await buildBootstrap(runtime, input);
            assert.deepEqual(calls, [`/api/cmsblock/blocks/${id}/published`]);
            const html = renderHtml(input, runtime, selected);
            assert.ok(html.includes(`<p>Approved ${id}</p>`));
            assert.match(html, /cmsblock-layout--image-right/);
            assert.doesNotMatch(html, /<pre>|onclick|script|<button/);
            const pending = { ...selected.published!, status: "inreview" as const };
            assert.doesNotMatch(renderHtml(input, runtime, {blockId: id, published: pending}), /Approved/);
            assert.doesNotMatch(renderHtml(input, runtime, {...selected, blockId: "another"}), /Approved/);
        }
        calls.length = 0;
        await buildBootstrap({ ...runtime, context: { ...context, blockId: "runtime_7" } });
        assert.deepEqual(calls, ["/api/cmsblock/blocks/runtime_7/published"]);
        await assert.rejects(buildBootstrap(runtime));
        await assert.rejects(buildBootstrap(runtime, { ...contract, data: { title: "Unbound" } }));
        input.data.structured.blockId = "../bad";
        await assert.rejects(buildBootstrap(runtime, input));
        assert.equal(calls.length, 1);
    } finally { globalThis.fetch = original; }
});

test("CTA previews use numbered classes when a class is missing or invalid", () => {
    const input = loadContract("region");
    input.data.structured.initialContent.cta = [
        {label: "Old link", href: "/old"},
        {label: "Invalid class", href: "/invalid", className: 'cmsblock-cta-bad" onclick="bad()'},
    ];
    const html = renderHtml(input);
    assert.match(html, /class="cmsblock-cta-1"/);
    assert.match(html, /class="cmsblock-cta-2"/);
    assert.doesNotMatch(html, /onclick/);
});
