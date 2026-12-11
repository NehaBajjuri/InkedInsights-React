import React from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClock } from "@fortawesome/free-solid-svg-icons";
import useApi from "../hooks/useApi";
import { categorySlug, formatDate } from "../utils/format";

export const CategoryLinks = ({ categories }) =>
  categories.map((c) => (
    <Link key={c.name} to={`/category/${categorySlug(c.name)}`} className="d-flex justify-content-between text-dark">
      <span>{c.name}</span>
      <span>({c.count})</span>
    </Link>
  ));

const Sidebar = () => {
  const categories = useApi("/posts/categories");
  const trending = useApi("/posts/trending", { limit: 4 });

  return (
    <aside id="sidebar" className="px-1">
      <section className="categories">
        <h2 className="text-center text-dark">Categories</h2>
        {categories.loading && <p className="text-center text-secondary">Loading…</p>}
        {categories.error && <p className="text-center text-secondary">{categories.error}</p>}
        {categories.data && <CategoryLinks categories={categories.data} />}
      </section>

      <section className="trending-post mt-3">
        <h2 className="text-center text-dark py-2">Trending Post</h2>

        {trending.loading && <p className="text-center text-secondary">Loading…</p>}
        {trending.data?.length === 0 && <p className="text-center text-secondary secondary-title">No posts yet.</p>}

        {trending.data?.map((post) => (
          <div className="post-item py-1" key={post.id}>
            <article className="article">
              <div className="d-flex">
                <Link to={`/post/${post.id}`}>
                  {post.image ? (
                    <img src={post.image} className="rounded px-1" alt={post.title} loading="lazy" />
                  ) : (
                    <span className="rounded px-1 thumb-placeholder" aria-hidden="true">
                      {post.title.charAt(0).toUpperCase()}
                    </span>
                  )}
                </Link>
                <div className="cart-body">
                  <div className="trending-category">
                    <Link to={`/category/${categorySlug(post.category)}`} className="link text-primary">
                      {post.category}
                    </Link>
                  </div>
                  <Link to={`/post/${post.id}`} className="text-title display-2 text-dark">
                    {post.title}
                  </Link>
                  <p className="secondary-title text-secondary display-3">
                    <span>
                      <FontAwesomeIcon icon={faClock} className="text-primary" /> {formatDate(post.createdAt)}
                    </span>
                  </p>
                </div>
              </div>
            </article>
          </div>
        ))}
      </section>
    </aside>
  );
};

export default Sidebar;
