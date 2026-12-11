import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";

/**
 * Fetches `url` (with optional axios `params`) and re-fetches when url, params or
 * `refreshKey` change. Pass url = null to skip fetching.
 */
export default function useApi(url, params, refreshKey = "") {
  const key = JSON.stringify(params || {});
  const [state, setState] = useState({ data: null, loading: !!url, error: null });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!url) return undefined;
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    api
      .get(url, { params: JSON.parse(key), signal: controller.signal })
      .then((res) => setState({ data: res.data, loading: false, error: null }))
      .catch((err) => {
        const msg = errorMessage(err);
        if (msg) setState({ data: null, loading: false, error: msg });
      });
    return () => controller.abort();
  }, [url, key, nonce, refreshKey]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { ...state, reload };
}
