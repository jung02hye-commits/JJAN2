// 02 맞춤 추천 질문 (와이어프레임 칩 문구 그대로)
export const QUESTIONS = [
  { key: "companion", label: "누구와", max: 1, options: ["혼자", "친구", "연인", "가족·부모님", "동기·선후배"] },
  { key: "occasion", label: "어떤 자리", max: 1, options: ["홈파티", "생일·기념일", "데이트", "혼술", "선물", "피크닉·여행", "모임·뒤풀이"] },
  { key: "foods", label: "어떤 음식", max: 2, options: ["고기", "회·해산물", "치킨·튀김", "피자·파스타", "매운 음식", "치즈·과일", "디저트", "안주 없이"] },
  { key: "budget", label: "예산 (1병)", max: 1, options: ["~1만", "1~2만", "2~3만", "3~5만", "5만 이상"] },
  { key: "tastes", label: "선호 맛", max: 2, options: ["달달한", "상큼한", "깔끔한", "묵직한", "톡 쏘는", "순한"] },
] as const;

export type Key = (typeof QUESTIONS)[number]["key"];
export type Answers = Record<Key, string[]>;
export const EMPTY: Answers = { companion: [], occasion: [], foods: [], budget: [], tastes: [] };

export function loadAnswers(): Answers {
  try {
    const saved = sessionStorage.getItem("jan_answers");
    if (saved) return { ...EMPTY, ...JSON.parse(saved) };
  } catch {}
  return EMPTY;
}

export function saveAnswers(a: Answers) {
  try { sessionStorage.setItem("jan_answers", JSON.stringify(a)); } catch {}
}

export function toBody(a: Answers, exclude: number[] = []) {
  return { companion: a.companion[0] ?? null, occasion: a.occasion[0] ?? null, foods: a.foods, budget: a.budget[0] ?? null, tastes: a.tastes, exclude_ids: exclude };
}

export function summary(a: Answers): string[] {
  return [...a.companion, ...a.occasion, ...a.foods, ...a.budget, ...a.tastes];
}
