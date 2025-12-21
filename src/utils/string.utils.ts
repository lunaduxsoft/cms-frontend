/**
 * Truncates a string to a specified maximum length and appends an ellipsis if necessary.
 *
 * This function handles Unicode characters correctly (including emojis) and avoids breaking
 * multi-byte characters. It returns an empty string if the input is `null` or `undefined`.
 *
 * @param {string | null | undefined} str - The input string to truncate.
 * @param {number} [maxLength=50] - The maximum number of characters to keep from the string.
 * @returns {string} The truncated string with an ellipsis (`…`) appended if truncation occurred,
 *                   or the original string if it is shorter than or equal to `maxLength`.
 *
 * @example
 * truncateString("Hello World!", 5);
 * // Returns: "Hello…"
 *
 * @example
 * truncateString("👍🏽🌍", 1);
 * // Returns: "👍…"
 *
 * @example
 * truncateString(null, 10);
 * // Returns: ""
 */

export const truncateString = (str?: string | null, maxLength = 50): string => {
  if (!str) return "";

  const chars = Array.from(str); // handles Unicode correctly

  if (chars.length <= maxLength) return str;

  return `${chars.slice(0, maxLength).join("")}…`;
};

/**
 * Checks whether a given string exceeds a specified maximum length.
 *
 * This function returns `true` if the string's length is greater than `maxLength`,
 * and `false` otherwise.
 *
 * @param {string} text - The string to check.
 * @param {number} [maxLength=50] - The maximum allowed length. Defaults to 50.
 * @returns {boolean} `true` if the string is longer than `maxLength`, otherwise `false`.
 *
 * @example
 * isTextTooLong("Hello World", 5); // Returns: true
 *
 * @example
 * isTextTooLong("Short text", 20); // Returns: false
 */
export const isTextTooLong = (
  text: string,
  maxLength: number = 50
): boolean => {
  return text.length > maxLength;
};

export const toKebab = (str: string | undefined | null) =>
  str
    ?.replace(/([a-z])([A-Z])/g, "$1-$2") // insert hyphen between lower→upper boundary
    .toLowerCase();
