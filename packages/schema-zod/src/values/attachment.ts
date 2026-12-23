import {
	attachmentEncodingTypes,
	convertIcsAttachment,
	type IcsAttachment,
	type ParseAttachment,
} from "ts-ics";
import * as z from "zod";
import { zIcsOtherParametersShape } from "./unknown";

export const zIcsAttachment: z.ZodType<IcsAttachment, IcsAttachment> = z.union([
	z.object({
		type: z.literal("uri"),
		url: z.url(),
		formatType: z.string().optional(),
		encoding: z.never().optional(),
		value: z.never().optional(),
		binary: z.never().optional(),
		...zIcsOtherParametersShape,
	}),
	z.object({
		type: z.literal("binary"),
		url: z.never().optional(),
		formatType: z.string().optional(),
		encoding: z.enum(attachmentEncodingTypes),
		value: z.enum(["BINARY"]),
		binary: z.string(),
		...zIcsOtherParametersShape,
	}),
]);

export const parseIcsAttachment: ParseAttachment = (...props) =>
	convertIcsAttachment(zIcsAttachment, ...props);
