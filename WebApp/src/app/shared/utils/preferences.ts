type StorageHost = { readonly localStorage?: Storage } | null | undefined;

export function readPreference(key: string, host: StorageHost = globalThis): string | null {
  try {
    return host?.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function savePreference(key: string, value: string, host: StorageHost = globalThis): void {
  try {
    host?.localStorage?.setItem(key, value);
  } catch {
    // Privacy settings or a full quota must not prevent in-memory choices.
  }
}
