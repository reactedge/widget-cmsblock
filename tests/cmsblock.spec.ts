import {expect, test, type Locator} from "@playwright/test";
import {BlockService} from "./BlockService.ts";
import {isContractRequest} from "./contracts.ts";

const contract = {
    data: {blockId: "news_7", title: "News editor", templateId: "editorial", source: {format: "text", content: "Opening hours"}},
    settings: {colour: "#285078"},
    integration: {requires: ["cmsblockApi"]},
};
const image = {src: "https://images.example.test/garden.svg", alt: "Garden entrance"};
const copy = "Our gardens open on Saturday.";
const reviewed = "<p>Open Saturday from 10 am.</p>";

let service: BlockService;
let widget: Locator;
let source: Locator;
let html: Locator;
let preview: Locator;

test.beforeEach(async ({page}) => {
    service = new BlockService(contract.data.blockId);
    await page.route(isContractRequest, route => route.fulfill({json: contract}));
    await page.route("**/reactedge-runtime.json", route => route.fulfill({json: {
        integrations: {cmsblockApi: {api: new URL(route.request().url()).origin}},
        context: {storeCode: "test", sku: "ABC"},
    }}));
    await page.route(`**/cmsblock/blocks/${service.id}**`, route => service.respond(route));
    await page.route(image.src, route => route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="80"/>',
    }));
    await page.goto("/?reactedge_debug=eager");
    widget = page.locator("cmsblock-widget");
    source = widget.getByLabel("Source content");
    html = widget.getByLabel("Draft HTML");
    preview = widget.locator('[aria-label="CMSBlock draft"]');
    await expect(widget).toBeVisible();
    await expect(source).toBeVisible();
});

function button(name: string) {
    return widget.getByRole("button", {name, exact: true});
}

async function addImage() {
    await widget.getByLabel("Image URL").fill(image.src);
    await widget.getByLabel("Image alt text").fill(image.alt);
}

async function configure() {
    await source.fill(copy);
    await button("Use Minimal style").click();
    await button("Use Image right layout").click();
    await addImage();
}

async function save() {
    await button("Save source").click();
    await expect(button("Generate draft with AI")).toBeEnabled();
}

async function generate() {
    await save();
    await button("Generate draft with AI").click();
    await expect(html).toBeVisible();
}

async function review() {
    await source.fill(copy);
    await generate();
    await html.fill(reviewed);
    await button("Save HTML").click();
    await expect(button("Approve and publish")).toBeEnabled();
    await expect(button("Save HTML")).toBeDisabled();
}

test("Display the editor title using the title and colour defined in the contract.", async () => {
    const title = widget.getByRole("heading", {name: contract.data.title});
    await expect(title).toBeVisible();
    await expect(title).toHaveCSS("color", "rgb(40, 80, 120)");
});

test("Allow content editors to create or modify content using plain text or HTML.", async () => {
    for (const [format, content] of [["text", copy], ["html", "<b>New hours</b>"]] as const) {
        await widget.getByLabel("Content format").selectOption(format);
        await source.fill(content);
        await save();
        expect(service.record?.source).toMatchObject({format, content});
    }
});

test("Allow content editors to select an editorial, feature or promotional template.", async () => {
    for (const [label, id] of [["Minimal", "feature"], ["Promotional", "promotion"], ["Editorial", "editorial"]]) {
        const style = button("Use " + label + " style");
        await style.click();
        await expect(style).toHaveAttribute("aria-pressed", "true");
        await save();
        expect(service.record?.templateId).toBe(id);
    }
});

test("Allow content editors to position an image above, to the left or to the right of the content.", async ({page}) => {
    await page.setViewportSize({width: 1280, height: 900});
    await addImage();
    for (const position of ["above", "left", "right"]) {
        await test.step(position, async () => {
            await button("Use Image " + position + " layout").click();
            await generate();
            expect(service.record?.layoutId).toBe("image-" + position);
            const photo = preview.getByRole("img", {name: image.alt});
            await expect(photo).toBeVisible();
            const picture = (await photo.boundingBox())!;
            const text = (await preview.getByText(/^Draft:/).boundingBox())!;
            if (position === "above") expect(picture.y + picture.height).toBeLessThanOrEqual(text.y);
            if (position === "left") expect(picture.x + picture.width).toBeLessThanOrEqual(text.x);
            if (position === "right") expect(picture.x).toBeGreaterThanOrEqual(text.x + text.width);
            await button("Reject draft").click();
        });
    }
});

test("Allow content editors to provide an image URL and alternative text.", async () => {
    await addImage();
    await generate();
    expect(service.record?.image).toEqual(image);
    await expect(preview.getByRole("img", {name: image.alt})).toHaveAttribute("src", image.src);
});

test("Allow content editors to preview the source content before generating a draft.", async () => {
    await widget.getByLabel("Content format").selectOption("html");
    await source.fill(reviewed);
    await button("Inspect source").click();
    const inspected = widget.locator('[aria-label="Source preview"] code');
    await expect(inspected).toHaveText(reviewed);
    await expect(inspected.locator("p")).toHaveCount(0);
    await button("Hide source preview").click();
    await expect(inspected).toBeHidden();
    expect(service.calls).not.toContain("POST /generate");
});

test("Allow content editors to save their content and presentation preferences.", async ({page}) => {
    await configure();
    await save();
    await page.reload();
    await expect(source).toHaveValue(copy);
    await expect(button("Use Minimal style")).toHaveAttribute("aria-pressed", "true");
    await expect(button("Use Image right layout")).toHaveAttribute("aria-pressed", "true");
    await expect(widget.getByLabel("Image URL")).toHaveValue(image.src);
    await expect(widget.getByLabel("Image alt text")).toHaveValue(image.alt);
});

test("Allow content editors to discard unsaved changes and restore the previously saved content.", async () => {
    await configure();
    await save();
    await source.fill("Discard this text");
    await button("Use Editorial style").click();
    await button("Reset changes").click();
    await expect(source).toHaveValue(copy);
    await expect(button("Use Minimal style")).toHaveAttribute("aria-pressed", "true");
    await expect(button("Save source")).toBeDisabled();
});

test("Prevent draft generation until the source content and presentation preferences have been saved.", async () => {
    const generateDraft = button("Generate draft with AI");
    await expect(generateDraft).toBeDisabled();
    await save();
    await source.fill(copy);
    await expect(generateDraft).toBeDisabled();
    await save();
    await button("Use Promotional style").click();
    await expect(generateDraft).toBeDisabled();
    await save();
    expect(service.calls).not.toContain("POST /generate");
});

test("Allow content editors to request an AI-generated draft using the saved content and presentation preferences.", async () => {
    await configure();
    await generate();
    expect(service.calls.slice(-2)).toEqual(["PUT", "POST /generate"]);
    expect(service.record).toMatchObject({
        source: {format: "text", content: copy}, templateId: "feature", layoutId: "image-right", image,
    });
    await expect(preview).toContainText("Draft: " + copy);
    await expect(button("View")).toBeDisabled();
});

test("Allow content editors to review and modify the generated draft before publication.", async ({page}) => {
    await source.fill(copy);
    await generate();
    await expect(html).toHaveValue(/Draft: Our gardens/);
    await html.fill(reviewed);
    await expect(preview).toHaveText("Open Saturday from 10 am.");
    await button("Save HTML").click();
    await expect(button("Save HTML")).toBeDisabled();
    await page.reload();
    await expect(html).toHaveValue(reviewed);
    await expect(button("View")).toBeDisabled();
});

test("Prevent publication while the generated draft contains unsaved changes.", async () => {
    await generate();
    const publish = button("Approve and publish");
    await expect(publish).toBeEnabled();
    await html.fill(reviewed);
    await expect(publish).toBeDisabled();
    expect(service.calls).not.toContain("POST /approve");
    await button("Save HTML").click();
    await expect(publish).toBeEnabled();
});

test("Allow content editors to approve and request publication of the reviewed draft.", async () => {
    await review();
    await button("Approve and publish").click();
    await expect(widget.getByRole("article")).toHaveText("Open Saturday from 10 am.");
    expect(service.calls.at(-1)).toBe("POST /approve");
    await expect(button("Review")).toBeDisabled();
});

test("Allow content editors to reject a generated draft and return to editing.", async () => {
    await source.fill(copy);
    await generate();
    await button("Reject draft").click();
    await expect(source).toHaveValue(copy);
    await expect(source).toBeEditable();
    expect(service.calls.at(-1)).toBe("POST /reject");
    await expect(button("Review")).toBeDisabled();
    await expect(button("View")).toBeDisabled();
});

test("Display the published revision independently of subsequent draft changes.", async () => {
    await review();
    await button("Approve and publish").click();
    const live = widget.getByRole("article");
    await expect(live).toHaveText("Open Saturday from 10 am.");
    await button("Edit").click();
    await source.fill("Closed for repairs");
    await generate();
    await expect(preview).toContainText("Closed for repairs");
    await button("View").click();
    await expect(live).toHaveText("Open Saturday from 10 am.");
    await button("Review").click();
    await expect(preview).toContainText("Closed for repairs");
});

test("Inform content editors when loading, saving, generating or publishing content fails.", async ({page}) => {
    const alert = widget.getByRole("alert");
    service.fail = "GET";
    await page.reload();
    await expect(alert).toHaveText("Unavailable: GET");
    service.fail = "PUT";
    await source.fill(copy);
    await button("Save source").click();
    await expect(alert).toHaveText("Unavailable: PUT");
    service.fail = "POST /generate";
    await save();
    await button("Generate draft with AI").click();
    await expect(alert).toHaveText("Unavailable: POST /generate");
    service.fail = "POST /approve";
    await button("Generate draft with AI").click();
    await button("Approve and publish").click();
    await expect(alert).toHaveText("Unavailable: POST /approve");
    await expect(html).toBeVisible();
});
