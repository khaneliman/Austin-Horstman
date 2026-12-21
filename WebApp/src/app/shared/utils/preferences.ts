export function readPreference(key: string, storage: Storage | undefined = globalThis.localStorage): string | null {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function savePreference(
  key: string,
  value: string,
  storage: Storage | undefined = globalThis.localStorage
): void {
  try {
    storage?.setItem(key, value);
  } catch {
    // Privacy settings or a full quota must not prevent in-memory choices.
  }
}
