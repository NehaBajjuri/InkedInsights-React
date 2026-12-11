import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWandMagicSparkles } from "@fortawesome/free-solid-svg-icons";
import api, { errorMessage } from "../api";

/** Readers ask a question; the answer comes only from the post's text. */
const AskAi = ({ postId }) => {
  const [question, setQuestion] = useState("");
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const ask = async (e) => {
    e.preventDefault();
    const q = question.trim();
    if (!q) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.post(`/posts/${postId}/ask`, { question: q }, { timeout: 120000 });
      setAnswers((a) => [...a, { q, a: res.data.answer }]);
      setQuestion("");
    } catch (err) {
      setError(errorMessage(err, "Couldn't get an answer"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="ai-box mt-3">
      <div className="ai-box-title secondary-title">
        <FontAwesomeIcon icon={faWandMagicSparkles} className="text-primary" /> Ask AI about this post
      </div>
      {answers.map((item, i) => (
        <div key={i} className="ai-qa secondary-title">
          <p className="text-dark m-0">
            <strong>Q:</strong> {item.q}
          </p>
          <p className="text-dark">
            <strong>A:</strong> {item.a}
          </p>
        </div>
      ))}
      <form onSubmit={ask} className="d-flex ai-ask-form">
        <input
          className="form-control"
          type="text"
          maxLength={500}
          placeholder="e.g. What's the main takeaway?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button className="btn btn-primary text-light" type="submit" disabled={loading || !question.trim()}>
          {loading ? "Thinking…" : "Ask"}
        </button>
      </form>
      {error && <p className="secondary-title text-secondary display-3">{error}</p>}
      <p className="secondary-title text-secondary display-3 m-0">Answers are AI-generated from this post and may be imperfect.</p>
    </section>
  );
};

export default AskAi;
