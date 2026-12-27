import {useId} from 'react';
import type {CmsBlockDraft} from '../Model/CmsBlock.ts';
import {CmsBlockStylePicker} from './CmsBlockStylePicker.tsx';
import {CmsBlockLayoutPicker} from './CmsBlockLayoutPicker.tsx';
import {useCmsBlockControllerContext} from '../state/CmsBlock/CmsBlockControllerContext.tsx';

import {ImageFields} from './CmsBlockEditor/ImageFields.tsx';

export const CmsBlockEditor = () => {
    const {draft, updateText, updateFormat} = useCmsBlockControllerContext();
    const eyebrowId = useId();
    const titleId = useId();
    const contentId = useId();
    const formatId = useId();

    return (
        <section className="cmsblock-editor__fields" aria-label="Block content">
            <label htmlFor={eyebrowId}>Eyebrow</label>
            <input id={eyebrowId} maxLength={500} value={draft.source.eyebrow ?? ''}
                onChange={event => updateText('eyebrow', event.target.value)}/>
            <label htmlFor={titleId}>Title</label>
            <input id={titleId} maxLength={500} value={draft.source.title ?? ''}
                onChange={event => updateText('title', event.target.value)}/>
            <label htmlFor={contentId}>Source content</label>
            <textarea id={contentId} rows={12} value={draft.source.content}
                onChange={event => updateText('content', event.target.value)}
                placeholder="Paste text or HTML here"/>
            <label htmlFor={formatId}>Content format</label>
            <select id={formatId} value={draft.source.format}
                onChange={event => updateFormat(event.target.value as CmsBlockDraft['source']['format'])}>
                <option value="text">Plain text</option>
                <option value="html">HTML source</option>
            </select>
            <ImageFields />
            <CmsBlockStylePicker />
            <CmsBlockLayoutPicker />
        </section>
    );
};
