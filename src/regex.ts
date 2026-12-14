// --- General ---

export const RX_ARRAY_NOTATION: RegExp = /\[(\d+)]/g; //get array notation
export const RX_DIGITS: RegExp = /^\d+$/; //digits
export const RX_EXTENSION: RegExp = /^\..+/; //.test
export const RX_HASH: RegExp = /^#/; //#test
export const RX_HASH_ID: RegExp = /^#[A-Za-z]+[\w\-:.]*$/; //#test
export const RX_HTML_TAGS: RegExp = /(<([^>]+)>)/gi; //<div>
export const RX_HYPHENATE: RegExp = /\B([A-Z])/g; //teSt
export const RX_LOWER_UPPER: RegExp = /([a-z])([A-Z])/g; //testTAt lower before upper
export const RX_NUMBER: RegExp = /^[0-9]*\.?[0-9]+$/; //123123 just number
export const RX_FLOAT_NUMBER: RegExp = /^\d+(\.\d+)?$|^\d+\.$/; //123.123
export const RX_PLUS: RegExp = /\+/g; //get plus
export const RX_REGEXP_REPLACE: RegExp = /[-/\\^$*+?.()|[\]{}]/g; //check [-/\\^$*+?.()|[\]{}]
export const RX_SPACES: RegExp = /[\s\uFEFF\xA0]+/g; //get spaces
export const RX_SPACE_SPLIT: RegExp = /\s+/; //first split spaces
// export const RX_STAR = /\/\*$/
export const RX_START_SPACE_WORD: RegExp = /(\s|^)(\w)/g; //get start space+character space characters
export const RX_TRIM_LEFT: RegExp = /^\s+/; //get spaces from start
export const RX_TRIM_RIGHT: RegExp = /\s+$/; //get spaces from end
export const RX_UNDERSCORE: RegExp = /_/g; //get _
export const RX_UN_KEBAB: RegExp = /-(\w)/g; //get -+character character

// --- Date ---

// Loose YYYY-MM-DD matching, ignores any appended time information
// Matches '1999-12-20', '1999-1-1', '1999-01-20T22:51:49.118Z', '1999-01-02 13:00:00'
export const RX_DATE: RegExp = /^\d+-\d\d?-\d\d?(?:\s|T|$)/; //get time first slice

// Time string RegEx (optional seconds)
export const RX_TIME: RegExp = /^([0-1]?[0-9]|2[0-3]):[0-5]?[0-9](:[0-5]?[0-9])?$/;

// --- URL ---

// HREFs must end with a hash followed by at least one non-hash character
export const RX_HREF: RegExp = /^.*(#[^#]+)$/;

export const RX_ENCODED_COMMA: RegExp = /%2C/g;
export const RX_ENCODE_REVERSE: RegExp = /[!'()*]/g;
export const RX_QUERY_START: RegExp = /^(\?|#|&)/;

// --- Aspect ---

export const RX_ASPECT: RegExp = /^\d+(\.\d*)?[/:]\d+(\.\d*)?$/;
export const RX_ASPECT_SEPARATOR: RegExp = /[/:]/;

// --- Locale ---

export const RX_STRIP_LOCALE_MODS: RegExp = /-u-.+/; //strip locale unicode extensions
export const RX_STRIP_LOCALE_MODS_GLOBAL: RegExp = /-u-.+/g; //strip locale unicode extensions
export const RX_LOCALE_MODS: RegExp = /-u-.+/; //locale unicode extensions
export const RX_LOCALE_MODS_GLOBAL: RegExp = /-u-.+/g; //locale unicode extensions
export const RX_LOCALE_MODS_START: RegExp = /^-u-.+/; //locale unicode extensions
export const RX_LOCALE_MODS_START_GLOBAL: RegExp = /^-u-.+/g; //locale unicode extensions
export const RX_LOCALE_MODS_END: RegExp = /-u-.+$/; //locale unicode extensions
export const RX_LOCALE_MODS_END_GLOBAL: RegExp = /-u-.+$/g; //locale unicode extensions
export const RX_LOCALE_MODS_SPLIT: RegExp = /-u-/; //locale unicode extensions
export const RX_LOCALE_MODS_SPLIT_GLOBAL: RegExp = /-u-/g; //locale unicode extensions
export const RX_LOCALE_MODS_SPLIT_START: RegExp = /^-u-/; //locale unicode extensions
export const RX_LOCALE_MODS_SPLIT_START_GLOBAL: RegExp = /^-u-/g; //locale unicode extensions
export const RX_LOCALE_MODS_SPLIT_END: RegExp = /-u-$/; //locale unicode extensions
export const RX_LOCALE_MODS_SPLIT_END_GLOBAL: RegExp = /-u-$/g; //locale unicode extensions

// --- General ---

export const RX_UPPERCASE: RegExp = /^[A-Z]+$/; //uppercase letters
export const RX_LOWERCASE: RegExp = /^[a-z]+$/; //lowercase letters
export const RX_EMAIL: RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; //email format
export const RX_URL: RegExp = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i; //URL format
export const RX_URL_PATH: RegExp = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i; //URL path format
export const RX_URL_QUERY: RegExp = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i; //URL query format
export const RX_URL_FRAGMENT: RegExp = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i; //URL fragment format
export const RX_IPV4: RegExp =
  /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/; //IPv4 format
export const RX_IPV6: RegExp =
  /([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)$/; //IPv6 format
/** IPv4 address (alias of RX_IPV4) */
export const RX_IP: RegExp = RX_IPV4;
export const RX_HEX_COLOR: RegExp = /^#?([a-fA-F0-9]{6}|[a-fA-F0-9]{3})$/; //hex color code
export const RX_UUID: RegExp = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i; //UUID format
export const RX_UUID_V1: RegExp =
  /^[0-9a-f]{8}-[0-9a-f]{4}-1[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i; //UUID v1 format
export const RX_UUID_V2: RegExp =
  /^[0-9a-f]{8}-[0-9a-f]{4}-2[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i; //UUID v2 format
export const RX_UUID_V3: RegExp =
  /^[0-9a-f]{8}-[0-9a-f]{4}-3[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i; //UUID v3 format
export const RX_UUID_V4: RegExp =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i; //UUID v4 format
export const RX_UUID_V5: RegExp =
  /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i; //UUID v5 format
export const RX_PHONE: RegExp =
  /^\+?[0-9]{1,4}?[-. ]?\(?[0-9]{1,3}\)?[-. ]?[0-9]{1,4}[-. ]?[0-9]{1,4}$/; //phone number
export const RX_CREDIT_CARD: RegExp =
  /^(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|6(?:011|5[0-9]{2})[0-9]{12}|(?:2131|1800|35\d{3})\d{11})$/; //credit card number
export const RX_SSN: RegExp = /^\d{3}-\d{2}-\d{4}$/; //social security number
export const RX_SSN_PARTIAL: RegExp = /^\d{3}-\d{2}-\d{1,4}$/; //partial social security number
export const RX_SSN_LAST_FOUR: RegExp = /^\d{4}$/; //last four of social security number
export const RX_SSN_FULL: RegExp = /^\d{9}$/; //full social security number
export const RX_SSN_FULL_DASH: RegExp = /^\d{3}-\d{2}-\d{4}$/; //full social security number with dashes
export const RX_SSN_FULL_SPACE: RegExp = /^\d{3} \d{2} \d{4}$/; //full social security number with spaces

// --- Date ---

// ISO 8601 date format
export const RX_ISO_DATE: RegExp =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?$/; // ISO date format
export const RX_ISO_DATE_TIME: RegExp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/; // ISO date time format
export const RX_ISO_DATE_TIME_MS: RegExp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{1,3}$/; // ISO date time with milliseconds
export const RX_ISO_DATE_TIME_TZ: RegExp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z|[+-]\d{2}:\d{2}$/; // ISO date time with time zone

// --- Time ---

// 12-hour time format (with optional AM/PM)
export const RX_TIME_12H: RegExp = /^(0?[1-9]|1[0-2]):[0-5][0-9] ?([AaPp][Mm])?$/;
export const RX_TIME_24H: RegExp = /^(0?[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/;
export const RX_TIME_24H_SECONDS: RegExp = /^(0?[0-9]|1[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/;
export const RX_TIME_24H_MS: RegExp = /^(0?[0-9]|1[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]\.\d{1,3}$/;
export const RX_TIME_24H_MS_TZ: RegExp =
  /^(0?[0-9]|1[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]\.\d{1,3}Z|[+-]\d{2}:\d{2}$/;

// --- HTML ---

// HTML comments
export const RX_HTML_COMMENT: RegExp = /<!--(.*?)-->/gs;
export const RX_HTML_TAG: RegExp = /<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s*\/>)/gi;
export const RX_HTML_TAG_NAME: RegExp = /<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s*\/>)/i;
export const RX_HTML_TAG_CONTENT: RegExp = /<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s*\/>)/i;
export const RX_HTML_TAG_ATTRIBUTES: RegExp = /<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s*\/>)/i;
export const RX_HTML_TAG_ATTRIBUTE: RegExp = /([a-z]+)="([^"]*)"/gi;
export const RX_HTML_TAG_ATTRIBUTE_NAME: RegExp = /([a-z]+)="([^"]*)"/i;
export const RX_HTML_TAG_ATTRIBUTE_VALUE: RegExp = /([a-z]+)="([^"]*)"/i;
export const RX_HTML_TAG_SELF_CLOSING: RegExp = /<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s*\/>)/i;
export const RX_HTML_TAG_OPENING: RegExp = /<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s*\/>)/i;
export const RX_HTML_TAG_CLOSING: RegExp = /<\/([a-z]+)>/i;
export const RX_HTML_TAG_TEXT: RegExp = /<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s*\/>)/i;
export const RX_HTML_TAG_TEXT_CONTENT: RegExp = /<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s*\/>)/i;
export const RX_HTML_TAG_TEXT_ATTRIBUTES: RegExp = /<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s*\/>)/i;
export const RX_HTML_TAG_TEXT_ATTRIBUTE: RegExp = /([a-z]+)="([^"]*)"/gi;
export const RX_HTML_TAG_TEXT_ATTRIBUTE_NAME: RegExp = /([a-z]+)="([^"]*)"/i;
export const RX_HTML_TAG_TEXT_ATTRIBUTE_VALUE: RegExp = /([a-z]+)="([^"]*)"/i;
export const RX_HTML_TAG_TEXT_SELF_CLOSING: RegExp = /<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s*\/>)/i;
export const RX_HTML_TAG_TEXT_OPENING: RegExp = /<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s*\/>)/i;
export const RX_HTML_TAG_TEXT_CLOSING: RegExp = /<\/([a-z]+)>/i;
export const RX_HTML_TAG_TEXT_TEXT: RegExp = /<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s*\/>)/i;
export const RX_HTML_TAG_TEXT_TEXT_CONTENT: RegExp = /<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s*\/>)/i;
export const RX_HTML_TAG_TEXT_TEXT_ATTRIBUTES: RegExp = /<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s*\/>)/i;
export const RX_HTML_TAG_TEXT_TEXT_ATTRIBUTE: RegExp = /([a-z]+)="([^"]*)"/gi;
export const RX_HTML_TAG_TEXT_TEXT_ATTRIBUTE_NAME: RegExp = /([a-z]+)="([^"]*)"/i;
export const RX_HTML_TAG_TEXT_TEXT_ATTRIBUTE_VALUE: RegExp = /([a-z]+)="([^"]*)"/i;

// --- File ---

// File path (basic, platform-independent)
export const RX_FILE_PATH: RegExp = /^(\/?[\w-]+)+\/?$/;
export const RX_FILE_PATH_WINDOWS: RegExp = /^(?:[a-zA-Z]:)?[\\/](?:[^\\/]+[\\/])*[^\\/]+$/;
export const RX_FILE_PATH_UNIX: RegExp = /^\/(?:[^/]+\/)*[^/]+$/;
export const RX_FILE_PATH_MAC: RegExp = /^\/(?:[^/]+\/)*[^/]+$/;

// --- JavaScript Identifiers ---

export const RX_JS_IDENTIFIER: RegExp = /^[$A-Z_][0-9A-Z_$]*$/i; //valid JavaScript identifier

// --- Whitespace ---

// Leading and trailing whitespace
export const RX_LEADING_TRAILING_WHITESPACE: RegExp = /^\s+|\s+$/g;

// --- JSON ---

// JSON string
export const RX_JSON_STRING: RegExp = /"(\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"/;
export const RX_JSON_NUMBER: RegExp = /-?\d*\.?\d+/;
export const RX_JSON_BOOLEAN: RegExp = /true|false/;
export const RX_JSON_NULL: RegExp = /null/;
export const RX_JSON_OBJECT: RegExp = /{.*}/;
export const RX_JSON_ARRAY: RegExp = /\[.*]/;
export const RX_JSON_VALUE: RegExp =
  /(?:"(\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"|true|false|null|-?\d*\.?\d+|{.*}|\[.*])/;
export const RX_JSON_PAIR: RegExp =
  /"(\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*":(?:"(\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"|true|false|null|-?\d*\.?\d+|{.*}|\[.*])/;
export const RX_JSON_ARRAY_ELEMENT: RegExp =
  /(?:"(\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"|true|false|null|-?\d*\.?\d+|{.*}|\[.*),?/;
export const RX_JSON_ARRAY_ELEMENT_LAST: RegExp =
  /(?:"(\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"|true|false|null|-?\d*\.?\d+|{.*}|\[.*),?/;
export const RX_JSON_ARRAY_ELEMENT_FIRST: RegExp =
  /(?:"(\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"|true|false|null|-?\d*\.?\d+|{.*}|\[.*),?/;
export const RX_JSON_ARRAY_ELEMENT_MIDDLE: RegExp =
  /(?:"(\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"|true|false|null|-?\d*\.?\d+|{.*}|\[.*),?/;

// --- Password ---

// Password (minimum 8 characters, at least one letter and one number)
export const RX_PASSWORD: RegExp = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
export const RX_PASSWORD_UPPERCASE: RegExp = /^(?=.*[A-Z])/;
export const RX_PASSWORD_LOWERCASE: RegExp = /^(?=.*[a-z])/;
export const RX_PASSWORD_NUMBER: RegExp = /^(?=.*\d)/;
export const RX_PASSWORD_SPECIAL: RegExp = /^(?=.*[!@#$%^&*])/;
