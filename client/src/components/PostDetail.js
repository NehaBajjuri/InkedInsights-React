import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { errorMessage } from "../api";
import useApi from "../hooks/useApi";
import { useAuth } from "../context/AuthContext";
import Post from "./Post";
import LikeButton from "./LikeButton";
import Comments from "./Comments";
import AiSummary from "./AiSummary";
import AskAi from "./AskAi";

const VIEWED_KEY = "inkedinsights_viewed";

function PostDetail() {
  const { id } = useParams();
  const { user, aiEnabled } = useAuth();
  const navigate = useNavigate();
  // Re-fetch when the user changes so `liked` and draft access are correct.
  const { data: post, loading, error } = useApi(`/posts/${id}`, undefined, user?.id || "");
  const [commentDelta, setCommentDelta] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => setCommentDelta(0), [id]);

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

  const shown = { ...post, commentCount: (post.commentCount || 0) + commentDelta };

  return (
    <Post
      post={shown}
      full
      beforeContent={aiEnabled && post.isPublished ? <AiSummary postId={post.id} cachedSummary={post.aiSummary} /> : null}
    >
      {!post.isPublished && <p className="alert alert-error text-center">This is a draft. Only you can see it.</p>}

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

      {post.isPublished && <LikeButton postId={post.id} initialLiked={post.liked} initialCount={post.likeCount} />}

      {post.author?.bio && (
        <div className="post-footer">
          <div className="post-author text-center py-2">
            <h3 className="text-title text-dark">{post.author.name}</h3>
            <p className="secondary-title text-secondary">{post.author.bio}</p>
          </div>
        </div>
      )}

      {aiEnabled && post.isPublished && <AskAi postId={post.id} />}

      {post.isPublished && (
        <Comments postId={post.id} postAuthorId={post.author?.id} onCountChange={(d) => setCommentDelta((c) => c + d)} />
      )}
    </Post>
  );
}

export default PostDetail;
