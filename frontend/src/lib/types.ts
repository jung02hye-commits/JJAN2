export type ProductBrief = {
  id: number;
  name: string;
  category: string;
  subtype: string;
  abv: number;
  volume: string;
  price: number;
  image: string;
  main_taste: string;
  pickup_available: boolean;
  nearest_store: { id: number; name: string; distance_m: number } | null;
};

export type RecoItem = ProductBrief & { role: string; reason: string };

export type StoreOffer = {
  store_id: number;
  name: string;
  address: string;
  hours: string;
  distance_m: number;
  walk_min: number;
  lat: number;
  lng: number;
  price: number;
  stock: number;
  stock_label: string;
};

export type ProductDetail = ProductBrief & {
  reason: string;
  taste: { key: string; label: string; value: number; text: string; tip?: string }[];
  serving: { temp: string; glass: string; food: string };
  similar: { id: number; name: string; image: string }[];
  stores: StoreOffer[];
};

export type Question = { key: string; title: string; max: number; options: string[] };

export type Reservation = {
  id: number;
  code: string;
  status: "reserved" | "picked_up" | "cancelled";
  quantity: number;
  unit_price: number;
  total_price: number;
  pickup_date: string;
  pickup_date_label: string;
  is_today: boolean;
  deadline: string;
  product: { id: number; name: string; category: string; abv: number; volume: string; image: string };
  store: { id: number; name: string; address: string; hours: string; lat: number; lng: number };
  review: { rating: number; rebuy: string; tags: string[] } | null;
};

/* ---------- 취향 기능 (왓챠피디아 레퍼런스) ---------- */
export type UserSummary = { id: number; nickname: string; bio: string; is_sample: boolean; rating_count: number };

export type RatedProduct = ProductBrief & { my_score: number | null; their_score: number | null };

export type SimilarUsers = {
  my_count: number;
  need: number;
  users: { user: UserSummary; match: number; common_count: number; both_liked: string[] }[];
};

export type UserPage = {
  user: UserSummary;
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

export type ProductRatings = {
  my_score: number | null;
  avg: number | null;
  count: number;
  taste_mates: { user_id: number; nickname: string; match: number; score: number }[];
};
