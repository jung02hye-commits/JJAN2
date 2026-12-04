"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "./api";
import { clearUser, getUserId } from "./user";

/** Redirects to onboarding (성인 확인) when no verified user is stored. */
export function useRequireUser() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (getUserId()) setReady(true);
    else router.replace("/onboarding");
  }, [router]);
  return ready;
}

export function useApi<T>(path: string | null) {
  const router = useRouter();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!path) return;
    let alive = true;
    setError(null);
    api<T>(path)
      .then((d) => alive && setData(d))
      .catch((e: unknown) => {
        if (!alive) return;
        if (e instanceof ApiError && e.status === 401) {
          clearUser();
          router.replace("/onboarding");
          return;
        }
        setError(e instanceof Error ? e.message : "문제가 생겼어요.");
      });
    return () => {
      alive = false;
    };
  }, [path, tick, router]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, error, reload, setData };
}

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2200);
    return () => clearTimeout(t);
  }, [msg]);
  return [msg, setMsg] as const;
}

/** Local "찜" list (no account system in the wireframe yet). */
export function useLikes() {
  const [likes, setLikes] = useState<number[]>([]);
  useEffect(() => {
    try {
      setLikes(JSON.parse(localStorage.getItem("jan.likes") ?? "[]"));
    } catch {}
  }, []);
  const toggle = (id: number) =>
    setLikes((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem("jan.likes", JSON.stringify(next));
      } catch {}
      return next;
    });
  return { likes, toggle };
}
