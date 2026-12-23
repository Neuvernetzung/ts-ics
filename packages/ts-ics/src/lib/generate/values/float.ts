/**
 * Formats a FLOAT (RFC 5545 §3.3.7): digits with an optional fraction, never in the exponent
 * notation that `String(number)` uses for very small and very large numbers.
 */
export const generateIcsFloat = (value: number) => {
  const string = String(value);
  const exponentIndex = string.search(/e/i);
  if (exponentIndex === -1) return string;

  const sign = string.startsWith("-") ? "-" : "";
  const mantissa = string.slice(sign.length, exponentIndex);
  const exponent = Number(string.slice(exponentIndex + 1));

  const [integer, fraction = ""] = mantissa.split(".");
  const digits = integer + fraction;
  const point = integer.length + exponent;

  if (point <= 0) return `${sign}0.${"0".repeat(-point)}${digits}`;
  if (point >= digits.length)
    return `${sign}${digits}${"0".repeat(point - digits.length)}`;
  return `${sign}${digits.slice(0, point)}.${digits.slice(point)}`;
};
