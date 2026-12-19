import { useCallback, useEffect, useState } from "react";
import { errorText } from "../lib/format.ts";

export interface QueryState<T> {
  data: T | undefined;
  error: string;
  loading: boolean;
  reload: () => void;
  /** Replace the data locally, e.g. with a mutation's result. */
  setData: (data: T) => void;
}

/** Run a GraphQL query when the component mounts (and when `load` changes). */
export function useQuery<T>(load: () => Promise<T>): QueryState<T> {
  const [data, setData] = useState<T | undefined>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    setLoading(true);
    load()
      .then((result) => {
        setData(result);
        setError("");
      })
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, [load]);

  useEffect(reload, [reload]);

  return { data, error, loading, reload, setData };
}
