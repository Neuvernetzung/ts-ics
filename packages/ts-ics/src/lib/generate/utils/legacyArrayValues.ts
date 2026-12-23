/**
 * Maps a field that held one value before it became an array to that array field,
 * e.g. `{ comment: "comments" }`.
 */
export type LegacyArrayKeys<TData extends object> = Record<string, keyof TData>;

/**
 * Moves the value of a field that became an array into that array, so objects written for the
 * old shape (e.g. `comment` instead of `comments`, #200) still generate every value.
 * The legacy value comes first, followed by the values already in the array.
 */
export const migrateLegacyArrayValues = <TData extends object>(
  data: TData,
  legacyKeys: LegacyArrayKeys<TData>
): TData => {
  const legacyKeysInData = Object.keys(legacyKeys).filter((legacyKey) =>
    Object.hasOwn(data, legacyKey)
  );

  if (legacyKeysInData.length === 0) return data;

  const migrated: Record<string, unknown> = { ...(data as object) };

  for (const legacyKey of legacyKeysInData) {
    const legacyValue = migrated[legacyKey];
    delete migrated[legacyKey];

    if (legacyValue === undefined || legacyValue === null) continue;

    const arrayKey = legacyKeys[legacyKey] as string;
    const arrayValue = migrated[arrayKey];

    migrated[arrayKey] = [
      legacyValue,
      ...(Array.isArray(arrayValue) ? arrayValue : []),
    ];
  }

  return migrated as TData;
};
