import { PublishedBlock } from "./PublishedBlock.tsx";
import { structuredDraft } from "../../Model/StructuredContent.ts";
import { StructuredPreview } from "./StructuredPreview.tsx";
import { readPreviewConfig, readWidgetConfig } from "../config/Config.ts";

type Props = {
    contract?: unknown;
    runtime?: unknown;
    bootstrapData?: unknown;
};

export const WidgetView = ({ contract, runtime, bootstrapData }: Props) => {
    const { data } = readPreviewConfig(contract);
    if (runtime !== undefined || bootstrapData !== undefined) {
        const id = runtime === undefined
            ? data.structured?.blockId
            : readWidgetConfig(contract, runtime).runtime.blockId;
        return <PublishedBlock bootstrap={bootstrapData} id={id ?? "demo"} />;
    }
    if (data.structured) {
        return <StructuredPreview draft={structuredDraft(data.structured.initialContent, data)} />;
    }
    return (
        <article>
            <h2 data-cmsblock-title>{data.title}</h2>
            {data.source.content && <p>{data.source.content}</p>}
        </article>
    );
};
