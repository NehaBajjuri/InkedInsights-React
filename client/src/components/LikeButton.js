import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart } from "@fortawesome/free-solid-svg-icons";
import api, { errorMessage } from "../api";
import { useAuth } from "../context/AuthContext";

const LikeButton = ({ postId, initialLiked, initialCount }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount || 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setLiked(initialLiked);
    setCount(initialCount || 0);
  }, [postId, initialLiked, initialCount]);

  const toggle = async () => {
    if (!user) return navigate("/login", { state: { from: location } });
    setBusy(true);
    setError("");
    try {
      const res = await api.post(`/posts/${postId}/like`);
      setLiked(res.data.liked);
      setCount(res.data.likeCount);
    } catch (err) {
      setError(errorMessage(err, "Couldn't update like"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="text-center">
      <button
        type="button"
        className={`btn like-button${liked ? " liked" : ""}`}
        onClick={toggle}
        disabled={busy}
        aria-pressed={liked}
      >
        <FontAwesomeIcon icon={faHeart} /> {liked ? "Liked" : "Like"} · {count}
      </button>
      {error && <p className="text-secondary secondary-title display-3">{error}</p>}
    </div>
  );
};

export default LikeButton;
