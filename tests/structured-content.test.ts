import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { matchesContent, type StructuredTemplate } from "../src/Model/StructuredContent.ts";


function fixture(name: string): StructuredTemplate {
    return JSON.parse(readFileSync(new URL(`../public/${name}.json`, import.meta.url), "utf8")).data.structured;
}

const story = fixture("florist-banner");
const delivery = fixture("florist-region");

test("Both actual content structures match their declared fields", () => {
    assert.ok(matchesContent(story.fields, story.initialContent));
    assert.ok(matchesContent(delivery.fields, delivery.initialContent));
    assert.equal(story.blockId, "florist-banner");
    assert.equal(delivery.blockId, "florist-region");
    assert.deepEqual(story.initialContent.image, {src: "/5409710.webp", alt: "Florist arranging fresh flowers at a wooden workbench"});
    assert.match(String(delivery.initialContent.content), /BS1.*City Centre/);
    assert.match(String(delivery.initialContent.content), /BS8.*Clifton/);
    assert.deepEqual(delivery.initialContent.cta, [{label:"Check your postcode", href:"/contact", className:"cmsblock-cta-postcode"}]);
    assert.deepEqual(story.initialContent.cta, {label:"Talk to a florist", href:"/contact", className:"cmsblock-cta-contact"});
    assert.ok(!matchesContent(delivery.fields, { ...delivery.initialContent, cta: [{ label: "Missing destination" }] }));
    assert.ok(!matchesContent(story.fields, { ...story.initialContent, unexpected: "value" }));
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

test("Local contract names match block IDs and preserve existing bookmarks", async () => {
    const { localContract } = await import("../src/bootstrap/config/localContract.ts");
    assert.equal(localContract(null), "default.json");
    for (const id of ["demo", story.blockId, delivery.blockId, "9New_block-21"]) {
        assert.equal(localContract(id), `${id}.json`);
    }
    for (const id of ["../file", "x/y", "x.json", "a".repeat(81)]) {
        assert.throws(() => localContract(id));
    }
    assert.deepEqual(fixture("default"), story);
    assert.deepEqual(fixture("banner"), story);
    assert.deepEqual(fixture("region"), delivery);
});
