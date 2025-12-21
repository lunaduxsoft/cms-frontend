export const regexPatternMap: Record<string, RegExp> = {
  alnum_underscore_hyphen_multispace: /^[A-Za-z0-9_\-\s]+$/,
  alnum_underscore_hyphen: /^[A-Za-z0-9_\-]+$/,
  extended_alnum_punctuation_multispace: /^[A-Za-z0-9.\(\)'&,\/\\\-\s]+$/,
  numeric_space_plus_hyphen: /^[+\-]?[0-9][0-9\s\-]*$/,
  alnum_hyphen_dot_comma_semicolon_multispace: /^[A-Za-z0-9\-\.,';:\/\s]+$/,
  alnum_full_extended_multispace: /^[A-Za-z0-9\-\.,';:\/()&\\@#\+\s]+$/,
  alnum_advanced_symbols_multiline: /^[A-Za-z0-9\-\.,'"&:;()\/$€£₹\\\s\n]+$/,
  alnum_parentheses_underscore_multispace: /^[A-Za-z0-9.\(\)'&,\/\\_\-\s]+$/,
};

export const regexPatternLabels: Record<string, string> = {
  alnum_underscore_hyphen_multispace:
    "Alphanumeric + underscore + hyphen + multiple spaces",

  alnum_underscore_hyphen: "Alphanumeric + underscore + hyphen (no spaces)",

  extended_alnum_punctuation_multispace:
    "Alphabets + numbers + punctuation (dot, parentheses, apostrophe, comma, hyphen, slashes, underscore) + multi-spaces",

  numeric_space_plus_hyphen:
    "Numeric + single space + leading plus (+) + hyphen",

  alnum_hyphen_dot_comma_semicolon_multispace:
    "Alphanumeric + hyphen + dot + comma + semicolon + multi-spaces",

  alnum_full_extended_multispace:
    "Alphanumeric + hyphen + dot + comma + semicolon + parentheses + slash + backslash + ampersand + @ + # + + + multispace",

  alnum_advanced_symbols_multiline:
    "Alphanumeric + extended symbols + multiple spaces + line breaks",

  alnum_parentheses_underscore_multispace:
    "Alphanumeric + dot + parentheses + apostrophe + ampersand + comma + hyphen + slashes + underscore + multi-spaces",
};

export const regexPatternDescriptions: Record<string, string> = {
  alnum_underscore_hyphen_multispace: `
Only alphabets (A–Z, a–z), numbers (0–9), underscore (_),
hyphen (-), and multiple spaces are allowed.
No special characters other than _ and -.
`,

  alnum_underscore_hyphen: `
Only alphabets, numbers, underscore (_) and hyphen (-) are allowed.
Spaces are NOT allowed.
`,

  extended_alnum_punctuation_multispace: `
Allows alphabets, numbers, dot (.), parentheses (), apostrophe ('), 
ampersand (&), comma (,), hyphen (-), forward slash (/), 
backslash (\\), underscore (_) and multiple spaces.
`,

  numeric_space_plus_hyphen: `
Only numeric digits (0–9), single spaces, hyphen (-),
and a leading plus (+) are allowed.
Useful for phone numbers.
`,

  alnum_hyphen_dot_comma_semicolon_multispace: `
Alphabets, numbers, hyphen (-), dot (.), comma (,),
single quote ('), colon (:), semicolon (;), forward slash (/)
and multiple spaces are allowed.
`,

  alnum_full_extended_multispace: `
Alphabets, numbers, hyphen, dot, comma, single quote, colon,
semicolon, parentheses, forward slash (/), back slash (\\),
ampersand (&), @, #, + and multiple spaces are allowed.
Great for international addresses and identifiers.
`,

  alnum_advanced_symbols_multiline: `
Alphabets, numbers, hyphen, dot, comma, single quote ('), 
double quotes ("), ampersand (&), colon, semicolon, parentheses (), 
forward slash (/), dollar ($), euro (€), pound (£), rupee (₹),
krona, backslash (\\), multiple spaces AND line breaks are allowed.
Perfect for multiline descriptions with currency symbols.
`,

  alnum_parentheses_underscore_multispace: `
Alphabets, numbers, dot (.), parentheses (), apostrophe ('), 
ampersand (&), comma (,), hyphen (-), forward slash (/), 
back slash (\\), underscore (_), and multiple spaces are allowed.
`,
};
