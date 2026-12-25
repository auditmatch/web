// Small checks for results that come from another program. A field with a new
// or unexpected value stops the build: a wrong page is worse than an old one.

export type Fields = Record<string, unknown>;

export function object(value: unknown, where: string): Fields {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error(`${where} must be an object`);
  return value as Fields;
}

export function list(value: unknown, where: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`${where} must be a list`);
  return value;
}

export function text(from: Fields, key: string): string {
  const value = from[key];
  if (typeof value !== "string") throw new Error(`${key} must be text`);
  return value;
}

/** Text that the main tool leaves out when it is empty. */
export function optional(from: Fields, key: string): string {
  return from[key] === undefined ? "" : text(from, key);
}

export function oneOf<T extends string>(from: Fields, key: string, allowed: readonly T[]): T {
  const value = text(from, key);
  if (!(allowed as readonly string[]).includes(value)) throw new Error(`${key} has an unknown value: ${JSON.stringify(value)}`);
  return value as T;
}
