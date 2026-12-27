import {useId} from 'react';
import {useCmsBlockControllerContext} from '../../state/CmsBlock/CmsBlockControllerContext.tsx';

export const ImageFields = () => {
    const imageUrlId = useId();
    const imageAltId = useId();
    const {draft, updateImage} = useCmsBlockControllerContext();
    return (
        <fieldset className="cmsblock-editor__fields">
            <legend>Content image</legend>
            <p>Provide an HTTPS image URL and alt text.</p>
            <label htmlFor={imageUrlId}>Image URL</label>
            <input id={imageUrlId} type="url" value={draft.image?.src ?? ''}
                onChange={event => updateImage('src', event.target.value)}
                placeholder="https://example.com/image.jpg"/>
            <label htmlFor={imageAltId}>Image alt text</label>
            <input id={imageAltId} value={draft.image?.alt ?? ''}
                onChange={event => updateImage('alt', event.target.value)}/>
        </fieldset>
    );
};
