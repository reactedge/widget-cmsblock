import { expect, test, type Locator } from "@playwright/test";

let story: Locator;
let delivery: Locator;
let calls: string[];

test.beforeEach(async ({ page }) => {
    calls = [];
    await page.route("**/cmsblock/blocks/**", route => {
        calls.push(route.request().url());
        return route.abort();
    });
    await page.goto("/?structured=1");
    story = page.getByRole("region", { name: "Our story", exact: true });
    delivery = page.getByRole("region", { name: "Local delivery", exact: true });
    await expect(story.getByLabel("Image path")).toBeVisible();
    await expect(delivery.getByLabel("Content (HTML)")).toBeVisible();
});

test("Allow content editors to edit fields from two different host-defined structured content templates without selecting a layout or generating a draft with AI.", async () => {
    await expect(story.getByLabel("Image path")).toHaveValue("/5409710.webp");
    await expect(story.getByLabel("Image alternative text")).toHaveValue("Florist arranging fresh flowers at a wooden workbench");
    await expect(story.getByLabel("Title", { exact: true })).toHaveValue("Your local Bristol florist");
    await expect(story.getByLabel("Link destination")).toHaveValue("/contact");
    await expect(delivery.getByLabel("Title", { exact: true })).toHaveValue("Flowers within 24 hours");
    await expect(delivery.getByLabel("Content (HTML)")).toHaveValue(/BS8/);
    await expect(delivery.getByLabel("Link text 1")).toHaveValue("Check your postcode");
    await expect(delivery.getByLabel("Image path")).toHaveCount(0);
    await expect(story.getByRole("button", { name: /generate|layout|style/i })).toHaveCount(0);
    await expect(delivery.getByRole("button", { name: /generate|layout|style/i })).toHaveCount(0);
    expect(calls).toEqual([]);
});

test("Allow content editors to edit, add and remove entries from a structured content collection.", async () => {
    await delivery.getByLabel("Link text 1").fill("Updated link");
    await delivery.getByRole("button", { name: "Add CTA link" }).click();
    await delivery.getByLabel("Link text 2").fill("New link");
    await delivery.getByLabel("Link destination 2").fill("/delivery");
    await delivery.getByRole("button", { name: "Remove CTA link 1" }).click();
    await delivery.getByRole("button", { name: "Save draft" }).click();
    const saved = delivery.getByRole("region", { name: "Saved draft" });
    await expect(saved).toContainText("New link");
    await expect(saved).toContainText("/delivery");
    await expect(saved).not.toContainText("Updated link");
    expect(calls).toEqual([]);
});

test("Allow content editors to save, review, discard unsaved changes and publish structured content without generation.", async () => {
    const heading = story.getByLabel("Title", { exact: true });
    const save = story.getByRole("button", { name: "Save draft" });
    const publish = story.getByRole("button", { name: "Publish saved draft" });
    await heading.fill("New heading");
    await expect(publish).toBeDisabled();
    await story.getByRole("button", { name: "Discard changes" }).click();
    await expect(heading).toHaveValue("Your local Bristol florist");
    await heading.fill("New heading");
    await save.click();
    await expect(story.getByRole("region", { name: "Saved draft" })).toContainText("New heading");
    await expect(story.getByRole("region", { name: "Published revision 0" })).not.toContainText("New heading");
    await publish.click();
    await expect(story.getByRole("region", { name: "Published revision 1" })).toContainText("New heading");
    expect(calls).toEqual([]);
});

test("Keep saved drafts and published structured revisions independent for each block across browser reloads.", async ({ page }) => {
    await story.getByLabel("Image path").fill("/new.webp");
    await story.getByRole("button", { name: "Save draft" }).click();
    await story.getByRole("button", { name: "Publish saved draft" }).click();
    await delivery.getByLabel("Content (HTML)").fill("New draft only");
    await delivery.getByRole("button", { name: "Save draft" }).click();
    await page.reload();
    await expect(story.getByRole("region", { name: "Published revision 1" })).toContainText("/new.webp");
    await expect(delivery.getByLabel("Content (HTML)")).toHaveValue("New draft only");
    await expect(delivery.getByRole("region", { name: "Published revision 0" })).not.toContainText("New draft only");
    expect(calls).toEqual([]);
});

test("Inform content editors when browser-local structured content cannot be loaded or saved.", async ({ page }) => {
    await page.evaluate(() => {
        Storage.prototype.setItem = () => { throw new Error("storage unavailable"); };
    });
    await story.getByLabel("Title", { exact: true }).fill("Not saved");
    await story.getByRole("button", { name: "Save draft" }).click();
    await expect(story.getByRole("alert")).toContainText("Could not save");
    await expect(story.getByRole("button", { name: "Publish saved draft" })).toBeDisabled();
    await page.reload();
    await page.evaluate(() => localStorage.setItem("reactedge:cmsblock:structured:v2:florist-banner", "invalid"));
    await page.reload();
    await expect(story.getByRole("alert")).toContainText("Could not load");
    await expect(delivery.getByLabel("Content (HTML)")).toBeVisible();
});
