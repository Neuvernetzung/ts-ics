// Löst negative Werte vom Ende her auf (-1 = letzter) und gibt `undefined` für Werte zurück, die es nicht gibt (z.B. 30. FEB).
export const resolveOrdinal = (value: number, length: number) => {
  const resolved = value < 0 ? length + value + 1 : value;
  if (resolved < 1 || resolved > length) return undefined;
  return resolved;
};
