import { z } from "zod";

export const DEFAULT_BLOCK_ID = "demo";
export const BlockIdSchema = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/, "Invalid CMSBlock identifier.");
