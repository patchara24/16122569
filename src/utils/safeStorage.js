const memoryStorage = new Map();

function getBrowserLocalStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Sandboxed iframes (e.g. Google Sites Embed Code) may throw SecurityError on window.localStorage access
  }
  return null;
}

export function safeStorageGet(key) {
  const k = String(key ?? '');
  if (!k) return null;
  const store = getBrowserLocalStorage();
  if (store) {
    try {
      const val = store.getItem(k);
      if (val !== null) return val;
    } catch {
      // Fall back to in-memory store
    }
  }
  return memoryStorage.has(k) ? memoryStorage.get(k) : null;
}

export function safeStorageSet(key, value) {
  const k = String(key ?? '');
  if (!k) return false;
  const strVal = String(value ?? '');
  memoryStorage.set(k, strVal);
  const store = getBrowserLocalStorage();
  if (store) {
    try {
      store.setItem(k, strVal);
      return true;
    } catch {
      // Ignore quota / SecurityError in sandboxed Google Sites iframes
    }
  }
  return false;
}

export function safeStorageRemove(key) {
  const k = String(key ?? '');
  if (!k) return;
  memoryStorage.delete(k);
  const store = getBrowserLocalStorage();
  if (store) {
    try {
      store.removeItem(k);
    } catch {
      // Ignore SecurityError in sandboxed Google Sites iframes
    }
  }
}
