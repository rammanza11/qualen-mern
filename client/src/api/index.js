import axios from "axios";
import { useEffect, useState } from "react";
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 25000,
});
api.defaults.withCredentials = true;
export const message = (e) =>
  e.response?.data?.error || "Connection failed. Please try again.";
export function useData(url) {
  const [state, set] = useState({}),
    [tick, bump] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    set({});
    api
      .get(url, { signal: c.signal })
      .then((r) => set({ data: r.data, url }))
      .catch((e) => {
        if (!c.signal.aborted) set({ error: message(e), url });
      });
    return () => c.abort();
  }, [url, tick]);
  return {
    ...(url === state.url ? state : {}),
    retry: () => bump((n) => n + 1),
  };
}
