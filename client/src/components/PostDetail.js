import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { errorMessage } from "../api";
import useApi from "../hooks/useApi";
import { useAuth } from "../context/AuthContext";
import Post from "./Post";

const VIEWED_KEY = "inkedinsights_viewed";

function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: post, loading, error } = useApi(`/posts/${id}`);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");

  // Count one view per post per browser session.
  useEffect(() => {
    const viewed = new Set(JSON.parse(sessionStorage.getItem(VIEWED_KEY) || "[]"));
    if (viewed.has(id)) return;
    viewed.add(id);
    sessionStorage.setItem(VIEWED_KEY, JSON.stringify([...viewed]));
    api.post(`/posts/${id}/view`).catch(() => {});
  }, [id]);

  useEffect(() => {
    if (post?.title) document.title = `${post.title} | InkedInsights`;
    return () => {
      document.title = "InkedInsights";
    };
  }, [post]);

  const isOwner = user && post?.author?.id === user.id;

  const onDelete = async () => {
    if (!window.confirm("Delete this post? This cannot be undone.")) return;
    try {
      setDeleting(true);
      await api.delete(`/posts/${id}`);
      navigate("/my-posts");
    } catch (err) {
      setActionError(errorMessage(err, "Failed to delete post"));
      setDeleting(false);
    }
  };

  if (loading) return <p className="text-center text-secondary secondary-title">Loading post…</p>;
  if (error)
    return (
      <div className="text-center secondary-title">
        <p className="text-dark">{error}</p>
        <Link to="/" className="text-primary">
          ← Back to all posts
        </Link>
      </div>
    );
  if (!post) return null;

  return (
    <Post post={post} full>
      {isOwner && (
        <div className="d-flex justify-content-center post-actions">
          <Link to={`/edit/${post.id}`} className="btn btn-primary text-light">
            Edit
          </Link>
          <button className="btn btn-danger text-light" onClick={onDelete} disabled={deleting}>
            {deleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      )}
      {actionError && <p className="alert alert-error text-center">{actionError}</p>}
      {post.author?.bio && (
        <div className="post-footer">
          <div className="post-author text-center py-2">
            <h3 className="text-title text-dark">{post.author.name}</h3>
            <p className="secondary-title text-secondary">{post.author.bio}</p>
          </div>
        </div>
      )}
    </Post>
  );
}

export default PostDetail;
