import type { ConvertLineType, ParseLineType } from "../parse";

/**
 * GEO: latitude and longitude in decimal degrees (RFC 5545 §3.8.1.6), written as two FLOATs
 * separated by a semicolon (`GEO:37.386013;-122.082932`).
 */
export type IcsGeo = {
  /** Latitude, -90 to 90; positive is north of the equator. */
  lat: number;
  /** Longitude, -180 to 180; positive is east of the prime meridian. */
  lon: number;
};

export type ConvertGeo = ConvertLineType<IcsGeo>;

export type ParseGeo = ParseLineType<IcsGeo>;
