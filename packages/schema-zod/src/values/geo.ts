import { convertIcsGeo, type IcsGeo, type ParseGeo } from "ts-ics";
import * as z from "zod";

/** GEO: latitude -90 to 90 and longitude -180 to 180 (RFC 5545 §3.8.1.6). */
export const zIcsGeo: z.ZodType<IcsGeo, IcsGeo> = z.object({
	lat: z.number().min(-90).max(90),
	lon: z.number().min(-180).max(180),
});

export const parseIcsGeo: ParseGeo = (...props) =>
	convertIcsGeo(zIcsGeo, ...props);
