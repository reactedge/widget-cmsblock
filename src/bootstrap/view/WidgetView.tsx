import { PublishedBlock } from "./PublishedBlock.tsx";
import { isStructuredContract, readPreviewConfig } from "../config/Config.ts";

type Props = {
    contract?: unknown;
    runtime?: unknown;
    bootstrapData?: unknown;
};

export const WidgetView = ({ contract, runtime, bootstrapData }: Props) => {
    if (runtime !== undefined || bootstrapData !== undefined) {
        if (isStructuredContract(contract)) return null;
        return <PublishedBlock bootstrap={bootstrapData} />;
    }

    const { data } = readPreviewConfig(contract);
    if (data.structured) {
        return (
            <article>
                <h2>{data.title}</h2>
                <pre>{JSON.stringify(data.structured.initialContent, null, 2)}</pre>
            </article>
        );
    }
    return (
        <article>
            <h2 data-cmsblock-title>{data.title}</h2>
            {data.source.content && <p>{data.source.content}</p>}
        </article>
    );
};
