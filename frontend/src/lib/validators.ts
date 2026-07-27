export const PHONE_RE = /^\d{10}$/;
export const ACCOUNT_RE = /^\d{9,18}$/;
export const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const BANKCODE_RE = /^[A-Z]{3}$/;

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

export function required(value: string, label: string): string | null {
  return value.trim() ? null : `${label} is required`;
}

export function pattern(value: string, re: RegExp, message: string): string | null {
  return re.test(value) ? null : message;
}

export function min(value: number, minimum: number, label: string): string | null {
  return value >= minimum ? null : `${label} must be at least ${minimum}`;
}
