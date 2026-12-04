const KEY = "jan.userId";

export function getUserId(): number | null {
  try {
    const v = localStorage.getItem(KEY);
    return v ? Number(v) : null;
  } catch {
    return null;
  }
}

export function setUserId(id: number) {
  try {
    localStorage.setItem(KEY, String(id));
  } catch {}
}

export function clearUser() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}
