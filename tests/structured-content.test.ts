import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { matchesContent, type StructuredTemplate } from "../src/Model/StructuredContent.ts";
import { loadStructuredRecord, saveStructuredRecord, storageKey } from "../src/services/cmsblock/StructuredContentStorage.ts";

function fixture(name: string): StructuredTemplate {
    return JSON.parse(readFileSync(new URL(`../public/structured-${name}.json`, import.meta.url), "utf8")).data.structured;
}

const story = fixture("story");
const delivery = fixture("delivery");

test("Both actual content structures match their declared fields", () => {
    assert.ok(matchesContent(story.fields, story.initialContent));
    assert.ok(matchesContent(delivery.fields, delivery.initialContent));
    assert.equal(story.blockId, "florist-banner");
    assert.equal(delivery.blockId, "florist-region");
    assert.deepEqual(story.initialContent.image, {src: "/5409710.webp", alt: "Florist arranging fresh flowers at a wooden workbench"});
    assert.match(String(delivery.initialContent.content), /BS1.*City Centre/);
    assert.match(String(delivery.initialContent.content), /BS8.*Clifton/);
    assert.deepEqual(delivery.initialContent.cta, [{label:"Check your postcode", href:"/contact"}]);
    assert.deepEqual(story.initialContent.cta, {label:"Talk to a florist", href:"/contact"});
    assert.ok(!matchesContent(delivery.fields, { ...delivery.initialContent, cta: [{ label: "Missing destination" }] }));
    assert.ok(!matchesContent(story.fields, { ...story.initialContent, unexpected: "value" }));
});

test("Draft and published snapshots stay independent across blocks", () => {
    const data = new Map<string, string>();
    const storage = { getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => { data.set(key, value); } };
    const initial = loadStructuredRecord(storage, story);
    const draft = { ...initial.draft, title: "Changed" };
    saveStructuredRecord(storage, story, { ...initial, draft });
    assert.equal(loadStructuredRecord(storage, story).draft.title, "Changed");
    assert.equal(loadStructuredRecord(storage, story).published.content.title, "Your local Bristol florist");
    saveStructuredRecord(storage, story, { draft, published: { revision: 1, content: draft } });
    assert.equal(loadStructuredRecord(storage, story).published.content.title, "Changed");
    assert.equal(loadStructuredRecord(storage, delivery).published.revision, 0);
    assert.equal(loadStructuredRecord(storage, delivery).draft.title, "Flowers within 24 hours");
    data.set(storageKey(story), "invalid");
    assert.throws(() => loadStructuredRecord(storage, story));
});

test("The existing API client uses the selected block ID and preserves the demo default", async () => {
    const { createCmsBlockApiClient } = await import("../src/services/cmsblock/CmsBlockApi.ts");
    const original = globalThis.fetch;
    const calls: string[] = [];
    globalThis.fetch = async (input) => {
        calls.push(String(input));
        return new Response(null, {status: 404});
    };
    try {
        await createCmsBlockApiClient("https://cms.example.test/").get();
        await createCmsBlockApiClient("https://cms.example.test/", "florist-banner").get();
        await createCmsBlockApiClient("https://cms.example.test", "florist-region").get();
        assert.deepEqual(calls, [
            "https://cms.example.test/cmsblock/blocks/demo",
            "https://cms.example.test/cmsblock/blocks/florist-banner",
            "https://cms.example.test/cmsblock/blocks/florist-region",
        ]);
        assert.throws(() => createCmsBlockApiClient("https://cms.example.test", "../other"));
    } finally { globalThis.fetch = original; }
});
