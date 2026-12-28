// The property matrix of RFC 5545 (with the extensions of RFC 7986) as data, so the
// conformance tests in this folder can be generated from it (#296). Every entry cites the
// section it comes from; change the matrix only together with the RFC text.

/** RFC 5545 §8.3.4: the value data types. */
export const VALUE_TYPES = [
	"BINARY",
	"BOOLEAN",
	"CAL-ADDRESS",
	"DATE",
	"DATE-TIME",
	"DURATION",
	"FLOAT",
	"INTEGER",
	"PERIOD",
	"RECUR",
	"TEXT",
	"TIME",
	"URI",
	"UTC-OFFSET",
] as const;

export type ValueType = (typeof VALUE_TYPES)[number];

type ParameterSpec = {
	/** The section of RFC 5545 (or RFC 7986, prefixed) that defines the parameter. */
	section: string;
	/** A value to add to a property, as written in a content line. */
	example: string;
};

/**
 * RFC 5545 §8.3.3: the property parameters, and those RFC 7986 §6 adds. `VALUE`, `ENCODING` and
 * `TZID` change how the value is read, so they are covered by the examples of each property.
 */
export const PARAMETERS = {
	ALTREP: { section: "3.2.1", example: '"http://example.com/altrep.html"' },
	CN: { section: "3.2.2", example: '"Jane Doe"' },
	CUTYPE: { section: "3.2.3", example: "GROUP" },
	"DELEGATED-FROM": { section: "3.2.4", example: '"mailto:from@example.com"' },
	"DELEGATED-TO": { section: "3.2.5", example: '"mailto:to@example.com"' },
	DIR: { section: "3.2.6", example: '"ldap://example.com:6666/o=ABC"' },
	ENCODING: { section: "3.2.7", example: "BASE64" },
	FMTTYPE: { section: "3.2.8", example: "text/plain" },
	FBTYPE: { section: "3.2.9", example: "BUSY-TENTATIVE" },
	LANGUAGE: { section: "3.2.10", example: "de-DE" },
	MEMBER: { section: "3.2.11", example: '"mailto:group@example.com"' },
	PARTSTAT: { section: "3.2.12", example: "TENTATIVE" },
	RANGE: { section: "3.2.13", example: "THISANDFUTURE" },
	RELATED: { section: "3.2.14", example: "END" },
	RELTYPE: { section: "3.2.15", example: "SIBLING" },
	ROLE: { section: "3.2.16", example: "CHAIR" },
	RSVP: { section: "3.2.17", example: "TRUE" },
	"SENT-BY": { section: "3.2.18", example: '"mailto:sender@example.com"' },
	TZID: { section: "3.2.19", example: "America/New_York" },
	VALUE: { section: "3.2.20", example: "TEXT" },
	DISPLAY: { section: "RFC 7986 6.1", example: "THUMBNAIL" },
	EMAIL: { section: "RFC 7986 6.2", example: "jane@example.com" },
	FEATURE: { section: "RFC 7986 6.3", example: "PHONE" },
	LABEL: { section: "RFC 7986 6.4", example: '"Join by phone"' },
} as const satisfies Record<string, ParameterSpec>;

export type ParameterName = keyof typeof PARAMETERS;

/** Parameters whose effect on the value the examples of a property cover. */
export const VALUE_PARAMETERS = [
	"VALUE",
	"ENCODING",
	"TZID",
] as const satisfies ParameterName[];

type PropertySpec = {
	section: string;
	/** The default value type first, then the ones `VALUE` may select. */
	valueTypes: readonly [ValueType, ...ValueType[]];
	/** The parameters besides `iana-param` and `x-param`, which every property allows. */
	parameters: readonly ParameterName[];
	/**
	 * Content lines, unfolded and unescaped only as far as the RFC does. The first carries no
	 * parameter, so a parameter can be added to it; together they cover every value type. A
	 * property that may occur more than once has at least two, all of them different.
	 */
	examples: readonly [string, ...string[]];
};

/** RFC 5545 §3.7 and §3.8, with the changes and additions of RFC 7986 §5. */
export const PROPERTIES = {
	// §3.7 Calendar properties
	CALSCALE: {
		section: "3.7.1",
		valueTypes: ["TEXT"],
		parameters: [],
		examples: ["CALSCALE:GREGORIAN"],
	},
	METHOD: {
		section: "3.7.2",
		valueTypes: ["TEXT"],
		parameters: [],
		examples: ["METHOD:REQUEST", "METHOD:X-CUSTOM"],
	},
	PRODID: {
		section: "3.7.3",
		valueTypes: ["TEXT"],
		parameters: [],
		examples: ["PRODID:-//ABC Corporation//NONSGML My Product//EN"],
	},
	VERSION: {
		section: "3.7.4",
		valueTypes: ["TEXT"],
		parameters: [],
		examples: ["VERSION:2.0"],
	},

	// §3.8.1 Descriptive component properties
	ATTACH: {
		section: "3.8.1.1",
		valueTypes: ["URI", "BINARY"],
		parameters: ["FMTTYPE", "ENCODING", "VALUE"],
		examples: [
			"ATTACH:CID:jsmith.part3.960817T083000.xyzMail@example.com",
			"ATTACH;FMTTYPE=application/postscript:ftp://example.com/pub/reports/r-960812.ps",
			"ATTACH;FMTTYPE=text/plain;ENCODING=BASE64;VALUE=BINARY:VGhlIHF1aWNrIGJyb3duIGZveCBqdW1wcyBvdmVyIHRoZSBsYXp5IGRvZy4",
		],
	},
	CATEGORIES: {
		section: "3.8.1.2",
		valueTypes: ["TEXT"],
		parameters: ["LANGUAGE"],
		examples: ["CATEGORIES:APPOINTMENT,EDUCATION", "CATEGORIES:MEETING"],
	},
	CLASS: {
		section: "3.8.1.3",
		valueTypes: ["TEXT"],
		parameters: [],
		examples: ["CLASS:PUBLIC", "CLASS:CONFIDENTIAL", "CLASS:X-SECRET"],
	},
	COMMENT: {
		section: "3.8.1.4",
		valueTypes: ["TEXT"],
		parameters: ["ALTREP", "LANGUAGE"],
		examples: [
			"COMMENT:The meeting really needs to include both ourselves\\, and the customer.",
			"COMMENT;LANGUAGE=de:Zweiter Kommentar\\; mit Semikolon",
		],
	},
	DESCRIPTION: {
		section: "3.8.1.5",
		valueTypes: ["TEXT"],
		parameters: ["ALTREP", "LANGUAGE"],
		examples: [
			'DESCRIPTION:Meeting to provide technical review for "Phoenix" design.\\nHappy Face Conference Room.',
			"DESCRIPTION;LANGUAGE=de:Zweite Beschreibung",
		],
	},
	GEO: {
		section: "3.8.1.6",
		valueTypes: ["FLOAT"],
		parameters: [],
		examples: ["GEO:37.386013;-122.082932"],
	},
	LOCATION: {
		section: "3.8.1.7",
		valueTypes: ["TEXT"],
		parameters: ["ALTREP", "LANGUAGE"],
		examples: [
			"LOCATION:Conference Room - F123\\, Bldg. 002",
			'LOCATION;ALTREP="http://xyzcorp.com/conf-rooms/f123.vcf":Conference Room - F123',
		],
	},
	"PERCENT-COMPLETE": {
		section: "3.8.1.8",
		valueTypes: ["INTEGER"],
		parameters: [],
		examples: ["PERCENT-COMPLETE:39", "PERCENT-COMPLETE:0"],
	},
	PRIORITY: {
		section: "3.8.1.9",
		valueTypes: ["INTEGER"],
		parameters: [],
		examples: ["PRIORITY:1", "PRIORITY:0"],
	},
	RESOURCES: {
		section: "3.8.1.10",
		valueTypes: ["TEXT"],
		parameters: ["ALTREP", "LANGUAGE"],
		examples: [
			"RESOURCES:EASEL,PROJECTOR,VCR",
			"RESOURCES;LANGUAGE=fr:Nettoyeur haute pression",
		],
	},
	STATUS: {
		section: "3.8.1.11",
		valueTypes: ["TEXT"],
		parameters: [],
		examples: ["STATUS:TENTATIVE", "STATUS:CONFIRMED", "STATUS:CANCELLED"],
	},
	SUMMARY: {
		section: "3.8.1.12",
		valueTypes: ["TEXT"],
		parameters: ["ALTREP", "LANGUAGE"],
		examples: [
			"SUMMARY:Department Party",
			"SUMMARY;LANGUAGE=de:Abteilungsfeier\\, mit Komma",
		],
	},

	// §3.8.2 Date and time component properties
	COMPLETED: {
		section: "3.8.2.1",
		valueTypes: ["DATE-TIME"],
		parameters: [],
		examples: ["COMPLETED:19960401T150000Z"],
	},
	DTEND: {
		section: "3.8.2.2",
		valueTypes: ["DATE-TIME", "DATE"],
		parameters: ["VALUE", "TZID"],
		examples: [
			"DTEND:19960401T150000Z",
			"DTEND;VALUE=DATE:19980704",
			"DTEND;TZID=America/New_York:19980119T030000",
			"DTEND:19980119T030000",
		],
	},
	DUE: {
		section: "3.8.2.3",
		valueTypes: ["DATE-TIME", "DATE"],
		parameters: ["VALUE", "TZID"],
		examples: [
			"DUE:19980430T000000Z",
			"DUE;VALUE=DATE:19980430",
			"DUE;TZID=America/New_York:19980430T000000",
		],
	},
	DTSTART: {
		section: "3.8.2.4",
		valueTypes: ["DATE-TIME", "DATE"],
		parameters: ["VALUE", "TZID"],
		examples: [
			"DTSTART:19980118T073000Z",
			"DTSTART;VALUE=DATE:19980118",
			"DTSTART;TZID=America/New_York:19980119T020000",
			"DTSTART:19980118T230000",
		],
	},
	DURATION: {
		section: "3.8.2.5",
		valueTypes: ["DURATION"],
		parameters: [],
		examples: ["DURATION:PT1H0M0S", "DURATION:P15DT5H0M20S", "DURATION:P7W"],
	},
	FREEBUSY: {
		section: "3.8.2.6",
		valueTypes: ["PERIOD"],
		parameters: ["FBTYPE"],
		examples: [
			"FREEBUSY:19970308T160000Z/PT8H30M",
			"FREEBUSY;FBTYPE=FREE:19970308T160000Z/PT3H,19970308T200000Z/PT1H",
			"FREEBUSY;FBTYPE=X-CUSTOM:19970308T230000Z/19970309T000000Z",
		],
	},
	TRANSP: {
		section: "3.8.2.7",
		valueTypes: ["TEXT"],
		parameters: [],
		examples: ["TRANSP:TRANSPARENT", "TRANSP:OPAQUE"],
	},

	// §3.8.3 Time zone component properties
	TZID: {
		section: "3.8.3.1",
		valueTypes: ["TEXT"],
		parameters: [],
		examples: ["TZID:America/New_York", "TZID:/example.org/America/New_York"],
	},
	TZNAME: {
		section: "3.8.3.2",
		valueTypes: ["TEXT"],
		parameters: ["LANGUAGE"],
		examples: ["TZNAME:EST", "TZNAME;LANGUAGE=fr-CA:HNE"],
	},
	TZOFFSETFROM: {
		section: "3.8.3.3",
		valueTypes: ["UTC-OFFSET"],
		parameters: [],
		examples: ["TZOFFSETFROM:-0500", "TZOFFSETFROM:+1345"],
	},
	TZOFFSETTO: {
		section: "3.8.3.4",
		valueTypes: ["UTC-OFFSET"],
		parameters: [],
		examples: ["TZOFFSETTO:-0400", "TZOFFSETTO:+1245"],
	},
	TZURL: {
		section: "3.8.3.5",
		valueTypes: ["URI"],
		parameters: [],
		examples: ["TZURL:http://timezones.example.org/tz/America-Los_Angeles.ics"],
	},

	// §3.8.4 Relationship component properties
	ATTENDEE: {
		section: "3.8.4.1",
		valueTypes: ["CAL-ADDRESS"],
		parameters: [
			"CUTYPE",
			"MEMBER",
			"ROLE",
			"PARTSTAT",
			"RSVP",
			"DELEGATED-TO",
			"DELEGATED-FROM",
			"SENT-BY",
			"CN",
			"DIR",
			"LANGUAGE",
			"EMAIL",
		],
		examples: [
			"ATTENDEE:mailto:jsmith@example.com",
			'ATTENDEE;ROLE=REQ-PARTICIPANT;DELEGATED-FROM="mailto:bob@example.com";PARTSTAT=ACCEPTED;CN=Jane Doe:mailto:jdoe@example.com',
			'ATTENDEE;CUTYPE=GROUP;MEMBER="mailto:a@example.com","mailto:b@example.com";RSVP=TRUE:mailto:ietf-calsch@example.org',
		],
	},
	CONTACT: {
		section: "3.8.4.2",
		valueTypes: ["TEXT"],
		parameters: ["ALTREP", "LANGUAGE"],
		examples: [
			"CONTACT:Jim Dolittle\\, ABC Industries\\, +1-919-555-1234",
			'CONTACT;ALTREP="ldap://example.com:6666/o=ABC%20Industries":Jim Dolittle',
		],
	},
	ORGANIZER: {
		section: "3.8.4.3",
		valueTypes: ["CAL-ADDRESS"],
		parameters: ["CN", "DIR", "SENT-BY", "LANGUAGE", "EMAIL"],
		examples: [
			"ORGANIZER:mailto:jsmith@example.com",
			'ORGANIZER;CN=John Smith;SENT-BY="mailto:jane_doe@example.com":mailto:jsmith@example.com',
		],
	},
	"RECURRENCE-ID": {
		section: "3.8.4.4",
		valueTypes: ["DATE-TIME", "DATE"],
		parameters: ["VALUE", "TZID", "RANGE"],
		examples: [
			"RECURRENCE-ID:19960120T120000Z",
			"RECURRENCE-ID;VALUE=DATE:19960401",
			"RECURRENCE-ID;TZID=America/New_York:19960120T120000",
		],
	},
	"RELATED-TO": {
		section: "3.8.4.5",
		valueTypes: ["TEXT"],
		parameters: ["RELTYPE"],
		examples: [
			"RELATED-TO:jsmith.part7.19960817T083000.xyzMail@example.com",
			"RELATED-TO;RELTYPE=PARENT:19960401-080045-4000F192713-0052@example.com",
		],
	},
	URL: {
		section: "3.8.4.6",
		valueTypes: ["URI"],
		parameters: [],
		examples: ["URL:http://example.com/pub/calendars/jsmith/mytime.ics"],
	},
	UID: {
		section: "3.8.4.7",
		valueTypes: ["TEXT"],
		parameters: [],
		examples: ["UID:19960401T080045Z-4000F192713-0052@example.com"],
	},

	// §3.8.5 Recurrence component properties
	EXDATE: {
		section: "3.8.5.1",
		valueTypes: ["DATE-TIME", "DATE"],
		parameters: ["VALUE", "TZID"],
		examples: [
			"EXDATE:19960402T010000Z,19960403T010000Z,19960404T010000Z",
			"EXDATE;VALUE=DATE:19960405",
			"EXDATE;TZID=America/New_York:19960406T010000",
		],
	},
	RDATE: {
		section: "3.8.5.2",
		valueTypes: ["DATE-TIME", "DATE", "PERIOD"],
		parameters: ["VALUE", "TZID"],
		examples: [
			"RDATE:19970714T123000Z",
			"RDATE;VALUE=DATE:19970101,19970120,19970217",
			"RDATE;VALUE=PERIOD:19960403T020000Z/19960403T040000Z,19960404T010000Z/PT3H",
			"RDATE;TZID=America/New_York:19970714T083000",
		],
	},
	RRULE: {
		section: "3.8.5.3",
		valueTypes: ["RECUR"],
		parameters: [],
		examples: [
			"RRULE:FREQ=DAILY;COUNT=10",
			"RRULE:FREQ=MONTHLY;UNTIL=19971224T000000Z;BYDAY=1FR",
			"RRULE:FREQ=YEARLY;INTERVAL=2;BYMONTH=1;BYDAY=SU;BYHOUR=8,9;BYMINUTE=30;WKST=SU",
		],
	},

	// §3.8.6 Alarm component properties
	ACTION: {
		section: "3.8.6.1",
		valueTypes: ["TEXT"],
		parameters: [],
		examples: ["ACTION:AUDIO"],
	},
	REPEAT: {
		section: "3.8.6.2",
		valueTypes: ["INTEGER"],
		parameters: [],
		examples: ["REPEAT:4"],
	},
	TRIGGER: {
		section: "3.8.6.3",
		valueTypes: ["DURATION", "DATE-TIME"],
		parameters: ["VALUE", "RELATED"],
		examples: [
			"TRIGGER:-PT15M",
			"TRIGGER;RELATED=END:PT5M",
			"TRIGGER;VALUE=DATE-TIME:19980101T050000Z",
		],
	},

	// §3.8.7 Change management component properties
	CREATED: {
		section: "3.8.7.1",
		valueTypes: ["DATE-TIME"],
		parameters: [],
		examples: ["CREATED:19960329T133000Z"],
	},
	DTSTAMP: {
		section: "3.8.7.2",
		valueTypes: ["DATE-TIME"],
		parameters: [],
		examples: ["DTSTAMP:19971210T080000Z"],
	},
	"LAST-MODIFIED": {
		section: "3.8.7.3",
		valueTypes: ["DATE-TIME"],
		parameters: [],
		examples: ["LAST-MODIFIED:19960817T133000Z"],
	},
	SEQUENCE: {
		section: "3.8.7.4",
		valueTypes: ["INTEGER"],
		parameters: [],
		examples: ["SEQUENCE:2", "SEQUENCE:0"],
	},

	// §3.8.8 Miscellaneous properties (§3.8.8.1 and §3.8.8.2 are iana-prop and x-prop)
	"REQUEST-STATUS": {
		section: "3.8.8.3",
		valueTypes: ["TEXT"],
		parameters: ["LANGUAGE"],
		examples: [
			"REQUEST-STATUS:2.0;Success",
			"REQUEST-STATUS:3.7;Invalid calendar user;ATTENDEE:mailto:jsmith@example.com",
		],
	},

	// RFC 7986 §5 New properties
	NAME: {
		section: "RFC 7986 5.1",
		valueTypes: ["TEXT"],
		parameters: ["ALTREP", "LANGUAGE"],
		examples: ["NAME:Company Vacation Days", "NAME;LANGUAGE=de:Betriebsferien"],
	},
	"REFRESH-INTERVAL": {
		section: "RFC 7986 5.7",
		valueTypes: ["DURATION"],
		parameters: ["VALUE"],
		examples: ["REFRESH-INTERVAL;VALUE=DURATION:P1W"],
	},
	SOURCE: {
		section: "RFC 7986 5.8",
		valueTypes: ["URI"],
		parameters: [],
		examples: ["SOURCE;VALUE=URI:https://example.com/holidays.ics"],
	},
	COLOR: {
		section: "RFC 7986 5.9",
		valueTypes: ["TEXT"],
		parameters: [],
		examples: ["COLOR:turquoise"],
	},
	IMAGE: {
		section: "RFC 7986 5.10",
		valueTypes: ["URI", "BINARY"],
		parameters: ["VALUE", "ENCODING", "FMTTYPE", "ALTREP", "DISPLAY"],
		examples: [
			"IMAGE;VALUE=URI:http://example.com/images/party.png",
			"IMAGE;VALUE=URI;DISPLAY=BADGE;FMTTYPE=image/png:http://example.com/images/badge.png",
			"IMAGE;VALUE=BINARY;ENCODING=BASE64;FMTTYPE=image/png:iVBORw0KGgo",
		],
	},
	CONFERENCE: {
		section: "RFC 7986 5.11",
		valueTypes: ["URI"],
		parameters: ["VALUE", "FEATURE", "LABEL", "LANGUAGE"],
		examples: [
			"CONFERENCE;VALUE=URI:https://chat.example.com/audio?id=123456",
			"CONFERENCE;VALUE=URI;FEATURE=PHONE,MODERATOR;LABEL=Moderator dial-in:tel:+1-412-555-0123,,,654321",
		],
	},
} as const satisfies Record<string, PropertySpec>;

export type PropertyName = keyof typeof PROPERTIES;

/**
 * How often a property may occur in a component, as the ABNF comments of RFC 5545 §3.6 say:
 * `1` required, at most once; `?` optional, at most once; `*` optional, any number of times;
 * `+` required, any number of times.
 */
export type Cardinality = "1" | "?" | "*" | "+";

export const isMultiple = (cardinality: Cardinality) =>
	cardinality === "*" || cardinality === "+";

export const isRequired = (cardinality: Cardinality) =>
	cardinality === "1" || cardinality === "+";

/** The name of a component, as written after BEGIN (RFC 5545 §8.3.1). */
export type ComponentName =
	| "VCALENDAR"
	| "VEVENT"
	| "VTODO"
	| "VJOURNAL"
	| "VFREEBUSY"
	| "VTIMEZONE"
	| "STANDARD"
	| "DAYLIGHT"
	| "VALARM";

export type ComponentSpec = {
	name: ComponentName;
	section: string;
	properties: Partial<Record<PropertyName, Cardinality>>;
	/** Properties of which at most one may occur. */
	exclusive?: readonly (readonly [PropertyName, PropertyName])[];
	/** Properties that occur together or not at all. */
	together?: readonly (readonly [PropertyName, PropertyName])[];
	/** Examples that differ in this component from those of `PROPERTIES`. */
	examples?: Partial<Record<PropertyName, readonly [string, ...string[]]>>;
};

/** VEVENT, VTODO and VJOURNAL share most of their properties. */
const changeManagement = {
	DTSTAMP: "1",
	UID: "1",
	CREATED: "?",
	"LAST-MODIFIED": "?",
	SEQUENCE: "?",
} as const satisfies ComponentSpec["properties"];

const recurrence = {
	RRULE: "?",
	RDATE: "*",
	EXDATE: "*",
	"RECURRENCE-ID": "?",
} as const satisfies ComponentSpec["properties"];

/** DURATION and REPEAT are optional, but if one occurs, so must the other (RFC 5545 §3.6.6). */
const alarmRepeat = { DURATION: "?", REPEAT: "?" } as const;

/** The components of RFC 5545 §3.6, by the ABNF of each, and the calendar properties of §3.6 and §3.7. */
export const COMPONENTS = {
	VCALENDAR: {
		name: "VCALENDAR",
		section: "3.6",
		properties: {
			PRODID: "1",
			VERSION: "1",
			CALSCALE: "?",
			METHOD: "?",
			// RFC 7986 §5
			NAME: "*",
			DESCRIPTION: "*",
			UID: "?",
			"LAST-MODIFIED": "?",
			URL: "?",
			CATEGORIES: "*",
			"REFRESH-INTERVAL": "?",
			SOURCE: "?",
			COLOR: "?",
			IMAGE: "*",
		},
	},
	VEVENT: {
		name: "VEVENT",
		section: "3.6.1",
		properties: {
			...changeManagement,
			...recurrence,
			// Required when the calendar has no METHOD; ts-ics always requires it.
			DTSTART: "1",
			CLASS: "?",
			DESCRIPTION: "?",
			GEO: "?",
			LOCATION: "?",
			ORGANIZER: "?",
			PRIORITY: "?",
			STATUS: "?",
			SUMMARY: "?",
			TRANSP: "?",
			URL: "?",
			DTEND: "?",
			DURATION: "?",
			ATTACH: "*",
			ATTENDEE: "*",
			CATEGORIES: "*",
			COMMENT: "*",
			CONTACT: "*",
			"REQUEST-STATUS": "*",
			"RELATED-TO": "*",
			RESOURCES: "*",
			// RFC 7986 §5.9 – §5.11
			COLOR: "?",
			IMAGE: "*",
			CONFERENCE: "*",
		},
		exclusive: [["DTEND", "DURATION"]],
	},
	VTODO: {
		name: "VTODO",
		section: "3.6.2",
		properties: {
			...changeManagement,
			...recurrence,
			CLASS: "?",
			COMPLETED: "?",
			DESCRIPTION: "?",
			DTSTART: "?",
			GEO: "?",
			LOCATION: "?",
			ORGANIZER: "?",
			"PERCENT-COMPLETE": "?",
			PRIORITY: "?",
			STATUS: "?",
			SUMMARY: "?",
			URL: "?",
			DUE: "?",
			DURATION: "?",
			ATTACH: "*",
			ATTENDEE: "*",
			CATEGORIES: "*",
			COMMENT: "*",
			CONTACT: "*",
			"REQUEST-STATUS": "*",
			"RELATED-TO": "*",
			RESOURCES: "*",
			COLOR: "?",
			IMAGE: "*",
			CONFERENCE: "*",
		},
		exclusive: [["DUE", "DURATION"]],
		examples: {
			STATUS: [
				"STATUS:NEEDS-ACTION",
				"STATUS:COMPLETED",
				"STATUS:IN-PROCESS",
				"STATUS:CANCELLED",
			],
		},
	},
	VJOURNAL: {
		name: "VJOURNAL",
		section: "3.6.3",
		properties: {
			...changeManagement,
			...recurrence,
			CLASS: "?",
			DTSTART: "?",
			ORGANIZER: "?",
			STATUS: "?",
			SUMMARY: "?",
			URL: "?",
			ATTACH: "*",
			ATTENDEE: "*",
			CATEGORIES: "*",
			COMMENT: "*",
			CONTACT: "*",
			DESCRIPTION: "*",
			"RELATED-TO": "*",
			"REQUEST-STATUS": "*",
			COLOR: "?",
			IMAGE: "*",
		},
		examples: {
			STATUS: ["STATUS:DRAFT", "STATUS:FINAL", "STATUS:CANCELLED"],
		},
	},
	VFREEBUSY: {
		name: "VFREEBUSY",
		section: "3.6.4",
		properties: {
			DTSTAMP: "1",
			UID: "1",
			CONTACT: "?",
			DTSTART: "?",
			DTEND: "?",
			ORGANIZER: "?",
			URL: "?",
			ATTENDEE: "*",
			COMMENT: "*",
			FREEBUSY: "*",
			"REQUEST-STATUS": "*",
		},
		examples: {
			// DTSTART and DTEND of a VFREEBUSY are UTC DATE-TIMEs (RFC 5545 §3.6.4).
			DTSTART: ["DTSTART:19980313T141711Z"],
			DTEND: ["DTEND:19980410T141711Z"],
		},
	},
	VTIMEZONE: {
		name: "VTIMEZONE",
		section: "3.6.5",
		properties: {
			TZID: "1",
			"LAST-MODIFIED": "?",
			TZURL: "?",
		},
	},
	STANDARD: {
		name: "STANDARD",
		section: "3.6.5",
		properties: {
			DTSTART: "1",
			TZOFFSETTO: "1",
			TZOFFSETFROM: "1",
			RRULE: "?",
			COMMENT: "*",
			RDATE: "*",
			TZNAME: "*",
		},
		examples: {
			// The onsets of an observance are local times (RFC 5545 §3.6.5).
			DTSTART: ["DTSTART:19671029T020000"],
			RDATE: ["RDATE:19671029T020000", "RDATE:19681027T020000,19691026T020000"],
			RRULE: ["RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU"],
		},
	},
	DAYLIGHT: {
		name: "DAYLIGHT",
		section: "3.6.5",
		properties: {
			DTSTART: "1",
			TZOFFSETTO: "1",
			TZOFFSETFROM: "1",
			RRULE: "?",
			COMMENT: "*",
			RDATE: "*",
			TZNAME: "*",
		},
		examples: {
			DTSTART: ["DTSTART:19870405T020000"],
			RDATE: ["RDATE:19870405T020000", "RDATE:19880403T020000,19890402T020000"],
			RRULE: ["RRULE:FREQ=YEARLY;BYMONTH=4;BYDAY=1SU;UNTIL=19980404T070000Z"],
			TZNAME: ["TZNAME:EDT", "TZNAME;LANGUAGE=fr-CA:HAE"],
		},
	},
	"VALARM:AUDIO": {
		name: "VALARM",
		section: "3.6.6",
		properties: {
			ACTION: "1",
			TRIGGER: "1",
			...alarmRepeat,
			ATTACH: "?",
		},
		together: [["DURATION", "REPEAT"]],
	},
	"VALARM:DISPLAY": {
		name: "VALARM",
		section: "3.6.6",
		properties: {
			ACTION: "1",
			DESCRIPTION: "1",
			TRIGGER: "1",
			...alarmRepeat,
		},
		together: [["DURATION", "REPEAT"]],
		examples: { ACTION: ["ACTION:DISPLAY"] },
	},
	"VALARM:EMAIL": {
		name: "VALARM",
		section: "3.6.6",
		properties: {
			ACTION: "1",
			DESCRIPTION: "1",
			TRIGGER: "1",
			SUMMARY: "1",
			ATTENDEE: "+",
			...alarmRepeat,
			ATTACH: "*",
		},
		together: [["DURATION", "REPEAT"]],
		examples: { ACTION: ["ACTION:EMAIL"] },
	},
} as const satisfies Record<string, ComponentSpec>;

export type ComponentId = keyof typeof COMPONENTS;

/** The examples of a property in a component. */
export const examplesOf = (
	component: ComponentSpec,
	property: PropertyName,
): readonly [string, ...string[]] =>
	component.examples?.[property] ?? PROPERTIES[property].examples;

/** RFC 5545 §8.3: the registries, and what RFC 7986 §9 adds to them. */
export const REGISTRIES = {
	/** §8.3.1 */
	components: [
		"VCALENDAR",
		"VEVENT",
		"VTODO",
		"VJOURNAL",
		"VFREEBUSY",
		"VTIMEZONE",
		"VALARM",
		"STANDARD",
		"DAYLIGHT",
	] as const satisfies ComponentName[],
	/** §8.3.2 and RFC 7986 §9.1 */
	properties: Object.keys(PROPERTIES) as PropertyName[],
	/** §8.3.3 and RFC 7986 §9.2 */
	parameters: Object.keys(PARAMETERS) as ParameterName[],
	/** §8.3.4 */
	valueTypes: VALUE_TYPES,
	/** §8.3.5 */
	calendarUserTypes: ["INDIVIDUAL", "GROUP", "RESOURCE", "ROOM", "UNKNOWN"],
	/** §8.3.6 */
	freeBusyTypes: ["FREE", "BUSY", "BUSY-UNAVAILABLE", "BUSY-TENTATIVE"],
	/** §8.3.7 */
	participationStatuses: [
		"NEEDS-ACTION",
		"ACCEPTED",
		"DECLINED",
		"TENTATIVE",
		"DELEGATED",
		"COMPLETED",
		"IN-PROCESS",
	],
	/** §8.3.8 */
	relationshipTypes: ["CHILD", "PARENT", "SIBLING"],
	/** §8.3.9 */
	participationRoles: [
		"CHAIR",
		"REQ-PARTICIPANT",
		"OPT-PARTICIPANT",
		"NON-PARTICIPANT",
	],
	/** §8.3.10; PROCEDURE is deprecated. */
	actions: ["AUDIO", "DISPLAY", "EMAIL"],
	/** §8.3.11 */
	classifications: ["PUBLIC", "PRIVATE", "CONFIDENTIAL"],
	/** RFC 7986 §9.3 */
	displayTypes: ["BADGE", "GRAPHIC", "FULLSIZE", "THUMBNAIL"],
	/** RFC 7986 §9.4 */
	featureTypes: [
		"AUDIO",
		"CHAT",
		"FEED",
		"MODERATOR",
		"PHONE",
		"SCREEN",
		"VIDEO",
	],
} as const;
