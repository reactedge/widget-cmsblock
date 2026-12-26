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
    assert.equal(story.initialContent.imageSrc, "/5409710.webp");
    assert.deepEqual(delivery.initialContent.areas, [
        { postcode: "BS1", neighbourhood: "City Centre & Harbourside" },
        { postcode: "BS6", neighbourhood: "Redland & Cotham" },
        { postcode: "BS7", neighbourhood: "Bishopston & Horfield" },
        { postcode: "BS8", neighbourhood: "Clifton & Hotwells" },
    ]);
    assert.ok(!matchesContent(delivery.fields, { ...delivery.initialContent, areas: [{ postcode: "BS1" }] }));
    assert.ok(!matchesContent(story.fields, { ...story.initialContent, unexpected: "value" }));
});

test("Draft and published snapshots stay independent across blocks", () => {
    const data = new Map<string, string>();
    const storage = { getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => { data.set(key, value); } };
    const initial = loadStructuredRecord(storage, story);
    const draft = { ...initial.draft, heading: "Changed" };
    saveStructuredRecord(storage, story, { ...initial, draft });
    assert.equal(loadStructuredRecord(storage, story).draft.heading, "Changed");
    assert.equal(loadStructuredRecord(storage, story).published.content.heading, "Your local");
    saveStructuredRecord(storage, story, { draft, published: { revision: 1, content: draft } });
    assert.equal(loadStructuredRecord(storage, story).published.content.heading, "Changed");
    assert.equal(loadStructuredRecord(storage, delivery).published.revision, 0);
    assert.equal(loadStructuredRecord(storage, delivery).draft.heading, "Flowers within");
    data.set(storageKey(story), "invalid");
    assert.throws(() => loadStructuredRecord(storage, story));
});
