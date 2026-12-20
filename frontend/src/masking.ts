const maskValue = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(maskValue);
  if (value && typeof value === "object")
    return maskObject(value as Record<string, unknown>);
  return value;
};
export const maskObject = (
  row: Record<string, unknown>,
): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key,
      /password|token|secret/i.test(key) ? "*****" : maskValue(value),
    ]),
  );
