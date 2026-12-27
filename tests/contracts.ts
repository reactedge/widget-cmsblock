import { readFileSync, readdirSync } from "node:fs";
import { readPreviewConfig } from "../src/bootstrap/config/Config.ts";

export function isContractRequest(url: URL) {
    return url.pathname.endsWith(".json") && !url.pathname.endsWith("/reactedge-runtime.json");
}

const directory = new URL("../public/", import.meta.url);

export function loadContract(name: "banner" | "region" | "default") {
    if (name === "default") return JSON.parse(readFileSync(new URL("default.json", directory), "utf8"));
    const templateId = name === "banner" ? "story" : "delivery";
    for (const file of readdirSync(directory, { withFileTypes: true })) {
        if (!file.isFile() || !file.name.endsWith(".json")) continue;
        const contract = JSON.parse(readFileSync(new URL(file.name, directory), "utf8"));
        if (contract.data?.structured?.templateId === templateId) return contract;
    }
    throw new Error(`Missing contract for template ${templateId}`);
}

export function structuredTemplate(name: "banner" | "region" | "default") {
    const { structured } = readPreviewConfig(loadContract(name)).data;
    if (!structured) throw new Error(`Missing structured content for ${name}`);
    return structured;
}
