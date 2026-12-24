// Browser storage can be full, or blocked in a private window.
// The site must keep working then, so a failure counts as "nothing saved".
export const readStored = <T>(key: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
};

export const store = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

export const forget = (key: string) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // nothing was stored
  }
};

// Each post keeps its own unsaved text on this device
export const draftKey = (post?: { id: string } | null) => `draft:${post?.id ?? "new"}`;
