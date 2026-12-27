import type {CmsBlockDraft} from '../Model/CmsBlock.ts';

type Props = {draft: CmsBlockDraft};

export const CmsBlockSourcePreview = ({draft}: Props) => (
    <div className="cmsblock-editor__preview" aria-label="Source preview">
        <h2>Source preview</h2>
        <p>HTML is shown as text here. Review the formatted block after preparing a draft.</p>
        <pre><code>{draft.source.content || 'No content entered yet.'}</code></pre>
    </div>
);
