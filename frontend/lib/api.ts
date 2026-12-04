export type Store = { id: number; name: string; kind: string; address: string; open_hours: string; distance_m: number; walk_min: number };

export type ProductCard = {
  id: number;
  name: string;
  category: string;
  subcategory: string;
  abv: number;
  volume_ml: number;
  volume_label: string;
  badge: string;
  summary: string;
  color: string;
  image: string;
  min_price: number | null;
  nearest_store: string | null;
  available: boolean;
  cocktail_count: number;
};

export type CocktailCard = { id: number; name: string; summary: string; difficulty: string; minutes: number };

export type ProductDetail = ProductCard & {
  description: string;
  taste_metrics: { label: string; value: number; text: string; tooltip?: string }[];
  serving: { label: string; value: string }[];
  pairings: { name: string; where: string; product_id: number | null }[];
  similar: ProductCard[];
  stores: { store: Store; price: number; stock: number; stock_label: string }[];
  cocktails: CocktailCard[];
};

export type CocktailDetail = CocktailCard & {
  abv_label: string;
  description: string;
  ingredients: { name: string; amount: string; source: string; product_id: number | null }[];
  steps: string[];
  tip: string;
  base_product: ProductCard;
  others: CocktailCard[];
  bundle_store: Store | null;
  bundle_items: Item[];
};

export type Theme = { id: number; title: string; subtitle: string; description: string; color: string };
export type Item = { product_id: number; quantity: number };
export type StoreOption = { store: Store; total: number; available: boolean; stock_label: string };

export type Order = {
  id: number;
  code: string;
  pickup_date: string;
  deadline: string;
  status: "reserved" | "picked_up" | "cancelled" | "expired";
  total: number;
  created_at: string;
  rating: number | null;
  rebuy: string | null;
  taste_tags: string[] | null;
  store: Store;
  items: { product_id: number; quantity: number; unit_price: number; product: ProductCard }[];
};

export const STATUS_LABEL: Record<Order["status"], string> = {
  reserved: "예약됨",
  picked_up: "픽업 완료",
  cancelled: "취소됨",
  expired: "자동 취소",
};

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    cache: "no-store",
  });
  if (!res.ok) {
    let msg = "요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.";
    try {
      const body = await res.json();
      if (typeof body.detail === "string") msg = body.detail;
    } catch {}
    throw new Error(msg);
  }
  return res.json();
}

export const won = (n: number | null | undefined) => (n == null ? "-" : n.toLocaleString("ko-KR") + "원");
export const meta = (p: ProductCard) => [p.category, p.subcategory, p.abv ? `${p.abv}%` : ""].filter(Boolean).join(" · ");

// 기기 식별자 · 생년월일 (로그인 도입 전 임시)
function store(key: string, value?: string): string | null {
  try {
    if (value !== undefined) localStorage.setItem(key, value);
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function deviceId(): string {
  let id = store("jan_device");
  if (!id) {
    id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `d-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    store("jan_device", id);
  }
  return id;
}

export const getBirth = () => store("jan_birth");
export const setBirth = (b: string) => store("jan_birth", b);
export const clearBirth = () => {
  try { localStorage.removeItem("jan_birth"); } catch {}
};

export function kstDate(offset = 0): { iso: string; label: string } {
  const now = new Date(Date.now() + 9 * 3600 * 1000 + offset * 86400 * 1000);
  const iso = now.toISOString().slice(0, 10);
  return { iso, label: `${now.getUTCMonth() + 1}/${now.getUTCDate()}` };
}

export function dayLabel(iso: string): string {
  for (const [i, name] of ["오늘", "내일", "모레"].entries()) if (kstDate(i).iso === iso) return `${name} ${kstDate(i).label}`;
  const [, mm, dd] = iso.split("-");
  return `${Number(mm)}/${Number(dd)}`;
}

export const formatCode = (c: string) => `${c.slice(0, 3)} ${c.slice(3)}`;

// ---------------------------------------------------------------- 취향 (왓챠피디아 레퍼런스)
export type UserOut = { id: number; nickname: string; bio: string; is_sample: boolean; rating_count: number };
export type RatedProduct = { product: ProductCard; my_score: number | null; their_score: number | null };
export type SimilarOut = { my_count: number; need: number; users: { user: UserOut; match: number; common_count: number; both_liked: string[] }[] };
export type UserPage = {
  user: UserOut;
  is_me: boolean;
  match: number | null;
  common_count: number;
  avg_score: number | null;
  favorite_category: string | null;
  both_liked: RatedProduct[];
  their_liked_new: RatedProduct[];
  their_disliked: RatedProduct[];
  conflicts: RatedProduct[];
  all_rated: RatedProduct[];
};
export type ProductRatings = { my_score: number | null; avg: number | null; count: number; taste_mates: { user_id: number; nickname: string; match: number; score: number }[] };

export const rate = (product_id: number, score: number | null) =>
  api<UserOut>(`/ratings?device_id=${deviceId()}`, { method: "PUT", body: JSON.stringify({ product_id, score }) });

export const scoreText = (n: number | null | undefined) => (n == null ? "-" : n.toFixed(1));
