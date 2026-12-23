import {
	convertIcsOrganizer,
	type IcsOrganizer,
	type ParseOrganizer,
} from "ts-ics";
import * as z from "zod";
import { zIcsOtherParametersShape } from "./unknown";

export const zIcsOrganizer: z.ZodType<IcsOrganizer, IcsOrganizer> = z.object({
	name: z.string().optional(),
	email: z.email(),
	dir: z.string().optional(),
	sentBy: z.email().optional(),
	language: z.string().optional(),
	...zIcsOtherParametersShape,
});

export const parseIcsOrganizer: ParseOrganizer = (...props) =>
	convertIcsOrganizer(zIcsOrganizer, ...props);
