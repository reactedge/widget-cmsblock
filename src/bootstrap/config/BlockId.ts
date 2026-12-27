import { z } from "zod";

export const BlockIdSchema = z.string({ error: "Set blockId in the CMS Block contract or runtime context." })
    .regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/, "Invalid CMSBlock identifier.");
