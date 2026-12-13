import { useCallback, useEffect, useState } from "react";
import api, { errMsg } from "./api";

/** GET a url; returns { data, loading, error, reload }. reload(true) refreshes without the spinner. */
export function useFetch(url, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await api.get(url);
        setData(res.data);
        setError("");
      } catch (e) {
        setError(errMsg(e));
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [url, ...deps]
  );

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load, setData };
}
