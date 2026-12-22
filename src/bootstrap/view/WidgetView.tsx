import { PublishedBlock } from "./PublishedBlock.tsx";
import { readPreviewConfig } from "../config/Config.ts";

type Props = {
    contract?: unknown;
    runtime?: unknown;
    bootstrapData?: unknown;
};

export const WidgetView = ({ contract, runtime, bootstrapData }: Props) => {
    if (runtime !== undefined || bootstrapData !== undefined) {
        return <PublishedBlock bootstrap={bootstrapData} />;
    }

    const { data } = readPreviewConfig(contract);
    return (
        <article>
            <h2 data-cmsblock-title>{data.title}</h2>
            {data.source.content && <p>{data.source.content}</p>}
        </article>
    );
};
