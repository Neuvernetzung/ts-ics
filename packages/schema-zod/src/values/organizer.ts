import {
	convertIcsOrganizer,
	type IcsOrganizer,
	type ParseOrganizer,
} from "ts-ics";
import * as z from "zod";
import { zIcsCalAddressUri } from "./calAddress";
import { zIcsOtherParametersShape } from "./unknown";

export const zIcsOrganizer: z.ZodType<IcsOrganizer, IcsOrganizer> = z.object({
	name: z.string().optional(),
	uri: zIcsCalAddressUri,
	dir: z.string().optional(),
	sentBy: zIcsCalAddressUri.optional(),
	language: z.string().optional(),
	...zIcsOtherParametersShape,
});

export const parseIcsOrganizer: ParseOrganizer = (...props) =>
	convertIcsOrganizer(zIcsOrganizer, ...props);
