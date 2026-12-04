export type ProductBrief = {
  id: number;
  name: string;
  category: string;
  subtype: string;
  abv: number;
  volume: string;
  price: number;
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
  similar: { id: number; name: string }[];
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
  product: { id: number; name: string; category: string; abv: number; volume: string };
  store: { id: number; name: string; address: string; hours: string; lat: number; lng: number };
  review: { rating: number; rebuy: string; tags: string[] } | null;
};
