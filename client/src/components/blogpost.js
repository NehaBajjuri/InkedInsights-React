import { useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import useApi from "../hooks/useApi";
import Post from "./Post";

/** Post feed: home, category (/category/:category), search (?search=), author (?author=), or the user's own posts. */
function BlogPost({ mine = false }) {
  const { category } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const author = searchParams.get("author") || "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const params = useMemo(() => {
    const p = { page, limit: 5 };
    if (category) p.category = category;
    if (search) p.search = search;
    if (author) p.author = author;
    return p;
  }, [category, search, author, page]);

  const { data, loading, error, reload } = useApi(mine ? "/posts/mine" : "/posts", mine ? undefined : params);

  const posts = mine ? data || [] : data?.posts || [];
  const totalPages = mine ? 1 : data?.totalPages || 0;

  const goToPage = (n) => {
    const next = new URLSearchParams(searchParams);
    if (n > 1) next.set("page", String(n));
    else next.delete("page");
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  let heading = "Latest Posts";
  if (mine) heading = "My Posts";
  else if (search) heading = `Search results for “${search}”`;
  else if (category) heading = category.charAt(0).toUpperCase() + category.slice(1);
  else if (author && posts[0]?.author?.name) heading = `Posts by ${posts[0].author.name}`;

  return (
    <section id="posts">
      <h2 className="text-title text-dark display-1 text-center mb-3">{heading}</h2>

      {loading && <p className="text-center text-secondary secondary-title">Loading posts…</p>}

      {error && (
        <div className="alert alert-error text-center">
          <p>{error}</p>
          <button className="btn btn-primary text-light" onClick={reload}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className="text-center secondary-title text-secondary">
          <p>No posts found.</p>
          <Link to="/create" className="btn btn-primary text-light">
            Write the first one
          </Link>
        </div>
      )}

      {!loading &&
        !error &&
        posts.map((post) => (
          <Post key={post.id || post._id} post={post}>
            {mine && !post.isPublished && <p className="text-center text-primary secondary-title">Draft</p>}
          </Post>
        ))}

      {!loading && totalPages > 1 && (
        <div className="d-flex justify-content-between pagination">
          <button className="btn btn-primary text-light" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
            ← Newer
          </button>
          <span className="secondary-title text-secondary">
            Page {page} of {totalPages}
          </span>
          <button className="btn btn-primary text-light" disabled={page >= totalPages} onClick={() => goToPage(page + 1)}>
            Older →
          </button>
        </div>
      )}
    </section>
  );
}

export default BlogPost;
