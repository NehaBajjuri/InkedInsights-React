import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWandMagicSparkles } from "@fortawesome/free-solid-svg-icons";
import api, { errorMessage } from "../api";

/** "TL;DR" box at the top of a post. Uses the cached summary when there is one. */
const AiSummary = ({ postId, cachedSummary }) => {
  const [summary, setSummary] = useState(cachedSummary || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setSummary(cachedSummary || "");
    setError("");
  }, [postId, cachedSummary]);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/posts/${postId}/summary`, { timeout: 120000 });
      setSummary(res.data.summary);
    } catch (err) {
      setError(errorMessage(err, "Couldn't summarize this post"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-box mt-2">
      <div className="ai-box-title secondary-title">
        <FontAwesomeIcon icon={faWandMagicSparkles} className="text-primary" /> AI summary
      </div>
      {summary ? (
        <p className="secondary-title text-dark m-0">{summary}</p>
      ) : (
        <button type="button" className="btn btn-primary text-light btn-sm" onClick={load} disabled={loading}>
          {loading ? "Summarizing…" : "Summarize this post"}
        </button>
      )}
      {error && <p className="secondary-title text-secondary display-3">{error}</p>}
    </div>
  );
};

export default AiSummary;
