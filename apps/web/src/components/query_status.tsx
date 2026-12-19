import type { ReactNode } from "react";

interface QueryStatusProps<T> {
  data: T | undefined;
  error: string;
  children: (data: T) => ReactNode;
}

/** Shows "Loading…" or the error until the data is there, then renders the children. */
export function QueryStatus<T>({ data, error, children }: QueryStatusProps<T>) {
  if (error && data === undefined) return <p className="error">{error}</p>;
  if (data === undefined) return <p className="muted">Loading…</p>;
  return <>{children(data)}</>;
}
