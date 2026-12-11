import React from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faClock, faEye, faHeart, faComments } from "@fortawesome/free-solid-svg-icons";
import { authorName, categorySlug, formatDate, toParagraphs } from "../utils/format";

/**
 * A single post in the theme's original article layout.
 * `full` renders the whole body; otherwise an excerpt with a "Read more" link.
 */
const Post = ({ post, full = false, beforeContent = null, children }) => {
  const id = post.id || post._id;
  const created = post.createdAt || post.created_at;
  const body = full ? toParagraphs(post.content) : [post.excerpt || post.content];

  return (
    <article id={full ? "post" : undefined} className="post">
      <div className="headings text-center">
        {post.category && (
          <div className="category">
            <Link to={`/category/${categorySlug(post.category)}`} className="nav-link">
              {post.category}
            </Link>
          </div>
        )}

        <div className="title">
          {full ? (
            <h1 className="text-title text-dark display-1">{post.title}</h1>
          ) : (
            <h2 className="text-title text-dark display-1">
              <Link to={`/post/${id}`} className="text-dark">
                {post.title}
              </Link>
            </h2>
          )}
        </div>

        <div className="meta">
          <Link to={post.author?.id ? `/?author=${post.author.id}` : "#"} className="link display-2 text-secondary px-1">
            <FontAwesomeIcon icon={faUser} /> {authorName(post)}
          </Link>
          <span className="link display-2 text-secondary px-1">
            <FontAwesomeIcon icon={faClock} /> {formatDate(created)}
          </span>
          <span className="link display-2 text-secondary px-1" title="Views">
            <FontAwesomeIcon icon={faEye} /> {post.views || 0}
          </span>
          <span className="link display-2 text-secondary px-1" title="Likes">
            <FontAwesomeIcon icon={faHeart} /> {post.likeCount || 0}
          </span>
          <span className="link display-2 text-secondary px-1" title="Comments">
            <FontAwesomeIcon icon={faComments} /> {post.commentCount || 0}
          </span>
        </div>
      </div>

      {post.image && (
        <div className="thumbnail mt-3">
          {full ? (
            <img src={post.image} className="thumbnail" alt={post.title} />
          ) : (
            <Link to={`/post/${id}`}>
              <img src={post.image} className="thumbnail" alt={post.title} loading="lazy" />
            </Link>
          )}
        </div>
      )}

      {beforeContent}

      <div className="content text-dark display-2 secondary-title mt-3">
        {body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        {!full && (
          <Link to={`/post/${id}`} className="text-primary">
            Read more →
          </Link>
        )}
        {full && post.tags?.length > 0 && (
          <div className="d-flex flex-wrap post-tags">
            {post.tags.map((t) => (
              <Link key={t} to={`/?search=${encodeURIComponent(t)}`} className="nav-link btn bg-light">
                #{t}
              </Link>
            ))}
          </div>
        )}
      </div>
      {children}
    </article>
  );
};

export default Post;
