import { PublishedBlock } from "./PublishedBlock.tsx";
import { structuredDraft } from "../../Model/StructuredContent.ts";
import { StructuredPreview } from "./StructuredPreview.tsx";
import { readPreviewConfig, readWidgetConfig, resolveBlockId } from "../config/Config.ts";

type Props = {
    contract?: unknown;
    runtime?: unknown;
    bootstrapData?: unknown;
};

export const WidgetView = ({ contract, runtime, bootstrapData }: Props) => {
    if (runtime !== undefined) {
        const config = readWidgetConfig(contract, runtime);
        return <PublishedBlock bootstrap={bootstrapData} id={config.runtime.blockId} />;
    }
    const { data } = readPreviewConfig(contract);
    if (bootstrapData !== undefined) {
        return <PublishedBlock bootstrap={bootstrapData} id={resolveBlockId(data)} />;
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
