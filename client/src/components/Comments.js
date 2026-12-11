import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import api, { errorMessage } from "../api";
import useApi from "../hooks/useApi";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/format";

const Comments = ({ postId, postAuthorId, onCountChange }) => {
  const { user } = useAuth();
  const location = useLocation();
  const { data, loading, error, reload } = useApi(`/posts/${postId}/comments`);
  const [extra, setExtra] = useState({ added: [], removed: new Set() });
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const comments = [...(data || []), ...extra.added].filter((c) => !extra.removed.has(c.id));

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    setFormError("");
    try {
      const res = await api.post(`/posts/${postId}/comments`, { content: text });
      setExtra((x) => ({ ...x, added: [...x.added, res.data] }));
      setText("");
      onCountChange?.(1);
    } catch (err) {
      setFormError(errorMessage(err, "Couldn't post your comment"));
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await api.delete(`/posts/${postId}/comments/${id}`);
      setExtra((x) => ({ ...x, removed: new Set([...x.removed, id]) }));
      onCountChange?.(-1);
    } catch (err) {
      setFormError(errorMessage(err, "Couldn't delete the comment"));
    }
  };

  return (
    <section className="post-comments mt-3">
      <h3 className="text-title text-dark display-1">Comments ({comments.length})</h3>

      {loading && <p className="text-secondary secondary-title">Loading comments…</p>}
      {error && (
        <p className="text-secondary secondary-title">
          {error}{" "}
          <button type="button" className="link-button text-primary" onClick={reload}>
            Retry
          </button>
        </p>
      )}
      {!loading && !error && comments.length === 0 && (
        <p className="text-secondary secondary-title">No comments yet. Start the conversation!</p>
      )}

      {comments.map((c) => {
        const canDelete = user && (c.author?.id === user.id || postAuthorId === user.id);
        return (
          <div key={c.id} className="comment py-1">
            <div className="d-flex justify-content-between">
              <span className="secondary-title text-dark">
                <FontAwesomeIcon icon={faUser} className="text-primary" /> {c.author?.name || "Unknown"}
                <span className="text-secondary display-3"> · {formatDate(c.createdAt)}</span>
              </span>
              {canDelete && (
                <button type="button" className="link-button text-secondary display-3" onClick={() => remove(c.id)}>
                  Delete
                </button>
              )}
            </div>
            <p className="secondary-title text-dark comment-body">{c.content}</p>
          </div>
        );
      })}

      {user ? (
        <form onSubmit={submit} className="mt-2">
          <textarea
            className="form-control"
            rows={3}
            maxLength={2000}
            placeholder="Write a comment…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {formError && <p className="alert alert-error">{formError}</p>}
          <button type="submit" className="btn btn-primary text-light mt-2" disabled={submitting || !text.trim()}>
            {submitting ? "Posting…" : "Post Comment"}
          </button>
        </form>
      ) : (
        <p className="secondary-title text-secondary">
          <Link to="/login" state={{ from: location }} className="text-primary">
            Login
          </Link>{" "}
          to join the discussion.
        </p>
      )}
    </section>
  );
};

export default Comments;
