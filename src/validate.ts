/**
 * Lightweight rule-based validation.
 *
 * @module helping-js/core/validate
 */

/** A RegExp (tested against `String(value)`) or a predicate `(value) => boolean`. */
export type Rule = RegExp | ((value: unknown) => boolean);

export interface ValidateResult {
  valid: boolean;
  errors: Record<string, boolean>;
}

/**
 * Validate an object against a map of rules. Only fields that have a rule are checked;
 * failed fields are reported as `errors[field] === false`.
 *
 * @example
 * validate({ email: 'a@b.co', age: 30 }, { email: RX_EMAIL, age: isNumber });
 * // => { valid: true, errors: {} }
 */
export function validate(
  data: Record<string, unknown>,
  rules: Record<string, Rule>
): ValidateResult {
  const errors: Record<string, boolean> = {};
  let valid = true;

  for (const key of Object.keys(rules)) {
    const rule = rules[key];
    const value = data[key];

    let pass = false;
    if (typeof rule === 'function') {
      pass = rule(value) === true;
    } else if (rule && typeof rule.test === 'function') {
      pass = rule.test(String(value ?? '')) === true;
    }

    if (!pass) {
      errors[key] = false;
      valid = false;
    }
  }

  return { valid, errors };
}
