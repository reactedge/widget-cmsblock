import { BlockIdSchema } from "./BlockId.ts";

/** Local development uses the same contract selection for the editor and SSR. */
export function localContract(selected: string | null): string {
    if (selected === null) return "default.json";
    const id = BlockIdSchema.parse(selected);
    if (id.toLowerCase() === "reactedge-runtime") throw new Error("Runtime configuration is not a content contract.");
    return `${id}.json`;
}
