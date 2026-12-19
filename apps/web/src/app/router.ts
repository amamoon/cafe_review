import { useEffect, useState } from "react";

export type Route =
  | { page: "cafes" }
  | { page: "cafe"; id: number }
  | { page: "review"; id: number }
  | { page: "mine" };

export function parseRoute(hash: string): Route {
  const [, page, id] = hash.replace(/^#/, "").split("/");
  if (page === "cafe" && id) return { page: "cafe", id: Number(id) };
  if (page === "review" && id) return { page: "review", id: Number(id) };
  if (page === "mine") return { page: "mine" };
  return { page: "cafes" };
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseRoute(location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseRoute(location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

export function go(hash: string) {
  location.hash = hash;
}
