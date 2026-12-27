import { readFileSync } from "node:fs";
import { readPreviewConfig } from "../src/bootstrap/config/Config.ts";

export function loadContract(name: string) {
    return JSON.parse(readFileSync(new URL(`../public/${name}.json`, import.meta.url), "utf8"));
}

export function structuredTemplate(name: string) {
    const { structured } = readPreviewConfig(loadContract(name)).data;
    if (!structured) throw new Error(`Missing structured content in ${name}.json`);
    return structured;
}
