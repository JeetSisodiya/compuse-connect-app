/** Web — no AsyncStorage native module; use localStorage */
export const persistentStorage = {
  async getItem(key: string): Promise<string | null> {
    try {
      if (typeof globalThis.localStorage === 'undefined') return null;
      return globalThis.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  async setItem(key: string, value: string): Promise<void> {
    try {
      globalThis.localStorage.setItem(key, value);
    } catch {
      /* quota / private mode */
    }
  },
  async removeItem(key: string): Promise<void> {
    try {
      globalThis.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};
