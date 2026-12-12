// Shared password-rule data used by the register, setup-password and profile
// security flows. Validation *policy* stays in each flow; this only defines
// the individual rules and evaluates them.

export type PasswordRule = {
  label: string;
  test: (password: string) => boolean;
};

export const PASSWORD_RULES: PasswordRule[] = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p) => /[0-9]/.test(p) },
  { label: 'One special character', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export function evaluatePassword(password: string): boolean[] {
  return PASSWORD_RULES.map((rule) => rule.test(password));
}
