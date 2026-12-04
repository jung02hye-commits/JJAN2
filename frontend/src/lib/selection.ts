export type Selection = Record<string, string[]>; // who, occasion, foods, budget, tastes

export const ORDER = ["who", "occasion", "foods", "budget", "tastes"] as const;

export function toQuery(sel: Selection): string {
  const q = new URLSearchParams();
  for (const k of ORDER) if (sel[k]?.length) q.set(k, sel[k].join(","));
  return q.toString();
}

export function fromQuery(params: URLSearchParams): Selection {
  const sel: Selection = {};
  for (const k of ORDER) {
    const v = params.get(k);
    if (v) sel[k] = v.split(",").filter(Boolean);
  }
  return sel;
}

export function toPayload(sel: Selection) {
  return {
    who: sel.who?.[0] ?? null,
    occasion: sel.occasion?.[0] ?? null,
    foods: sel.foods ?? [],
    budget: sel.budget?.[0] ?? null,
    tastes: sel.tastes ?? [],
  };
}
