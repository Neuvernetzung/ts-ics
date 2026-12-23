import * as z from "zod";

/** PRIORITY: 0 (undefined), 1 (highest) to 9 (lowest) (RFC 5545 §3.8.1.9). */
export const zIcsPriority = z.number().int().min(0).max(9);
