import assert from "node:assert/strict";
import { structuredTemplate } from "./contracts.ts";
import test from "node:test";
import { matchesContent } from "../src/Model/StructuredContent.ts";

const story = structuredTemplate("banner");
const delivery = structuredTemplate("region");

test("Both actual content structures match their declared fields", () => {
    assert.ok(matchesContent(story.fields, story.initialContent));
    assert.ok(matchesContent(delivery.fields, delivery.initialContent));
    assert.notEqual(story.blockId, delivery.blockId);
    assert.deepEqual(story.initialContent.image, {src: "/5409710.webp", alt: "Florist arranging fresh flowers at a wooden workbench"});
    assert.match(String(delivery.initialContent.content), /BS1.*City Centre/);
    assert.match(String(delivery.initialContent.content), /BS8.*Clifton/);
    assert.deepEqual(delivery.initialContent.cta, [{label:"Check your postcode", href:"/contact", className:"cmsblock-cta-postcode"}]);
    assert.deepEqual(story.initialContent.cta, {label:"Talk to a florist", href:"/contact", className:"cmsblock-cta-contact"});
    assert.ok(!matchesContent(delivery.fields, { ...delivery.initialContent, cta: [{ label: "Missing destination" }] }));
    assert.ok(!matchesContent(story.fields, { ...story.initialContent, unexpected: "value" }));
});

test("The API client requires a valid block ID and uses it for each request", async () => {
    const { createCmsBlockApiClient } = await import("../src/services/cmsblock/CmsBlockApi.ts");
    const original = globalThis.fetch;
    const calls: string[] = [];
    globalThis.fetch = async (input) => {
        calls.push(String(input));
        return new Response(null, {status: 404});
    };
    try {
        const ids = [story.blockId, delivery.blockId, "9New_block-21"];
        for (const id of ids) await createCmsBlockApiClient("https://cms.example.test/", id).get();
        assert.deepEqual(calls, ids.map(id => `https://cms.example.test/cmsblock/blocks/${id}`));
        assert.throws(() => createCmsBlockApiClient("https://cms.example.test", ""));
        assert.throws(() => createCmsBlockApiClient("https://cms.example.test", "../other"));
    } finally { globalThis.fetch = original; }
});

test("Local contract names match block IDs and preserve existing bookmarks", async () => {
    const { localContract } = await import("../src/bootstrap/config/localContract.ts");
    assert.equal(localContract(null), "default.json");
    for (const id of [story.blockId, delivery.blockId, "9New_block-21"]) {
        assert.equal(localContract(id), `${id}.json`);
    }
    for (const id of ["reactedge-runtime", "../file", "x/y", "x.json", "a".repeat(81)]) {
        assert.throws(() => localContract(id));
    }
    assert.deepEqual(structuredTemplate("default"), story);
});
