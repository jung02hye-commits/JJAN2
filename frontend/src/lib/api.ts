import { getUserId } from "./user";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const uid = getUserId();
  if (uid) headers.set("x-user-id", String(uid));
  let body = init.body;
  if (init.json !== undefined) {
    headers.set("content-type", "application/json");
    body = JSON.stringify(init.json);
  }
  const res = await fetch(`/api${path}`, { ...init, headers, body, cache: "no-store" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = typeof data?.detail === "string" ? data.detail : "문제가 생겼어요. 잠시 후 다시 시도해 주세요.";
    throw new ApiError(res.status, detail);
  }
  return data as T;
}

export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

export const distance = (m: number) => (m >= 1000 ? `${(m / 1000).toFixed(1)}km` : `${m}m`);
