import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { errorMessage } from "../api";

export const CATEGORIES = ["Travel", "Food", "Lifestyle", "Technology", "Fashion"];

const EMPTY = { title: "", content: "", category: "Lifestyle", image: "", tags: "", isPublished: true };

/** Create a post, or edit one at /edit/:id. */
const CreatePost = () => {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(editing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!editing) {
      setForm(EMPTY);
      return;
    }
    // Use /mine so drafts can be edited too.
    api
      .get("/posts/mine")
      .then((res) => {
        const post = res.data.find((p) => p.id === id);
        if (!post) throw new Error("not-owner");
        setForm({
          title: post.title,
          content: post.content,
          category: post.category,
          image: post.image || "",
          tags: (post.tags || []).join(", "),
          isPublished: post.isPublished,
        });
      })
      .catch((err) =>
        setError(err.message === "not-owner" ? "Post not found or you don't own it" : errorMessage(err, "Failed to load post"))
      )
      .finally(() => setLoading(false));
  }, [editing, id]);

  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.title.trim() || !form.content.trim()) return setError("Title and content are required");

    const payload = {
      ...form,
      title: form.title.trim(),
      image: form.image.trim(),
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
    };

    try {
      setSubmitting(true);
      const res = editing ? await api.put(`/posts/${id}`, payload) : await api.post("/posts", payload);
      navigate(res.data.isPublished ? `/post/${res.data.id}` : "/my-posts");
    } catch (err) {
      setError(errorMessage(err, "Failed to save post"));
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-center text-secondary secondary-title">Loading post…</p>;

  return (
    <section className="post-form">
      <h2 className="text-title text-dark display-1 text-center mb-3">{editing ? "Edit Post" : "Write a New Post"}</h2>

      {error && <p className="alert alert-error text-center">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label className="form-label secondary-title text-dark">
          Title
          <input className="form-control" type="text" maxLength={200} value={form.title} onChange={update("title")} required />
        </label>

        <label className="form-label secondary-title text-dark">
          Category
          <select className="form-control" value={form.category} onChange={update("category")}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>

        <label className="form-label secondary-title text-dark">
          Cover image URL <span className="text-secondary">(optional)</span>
          <input
            className="form-control"
            type="url"
            placeholder="https://…"
            value={form.image}
            onChange={update("image")}
          />
        </label>

        <label className="form-label secondary-title text-dark">
          Content <span className="text-secondary">(leave a blank line between paragraphs)</span>
          <textarea className="form-control" rows={14} value={form.content} onChange={update("content")} required />
        </label>

        <label className="form-label secondary-title text-dark">
          Tags <span className="text-secondary">(comma separated)</span>
          <input className="form-control" type="text" value={form.tags} onChange={update("tags")} />
        </label>

        <label className="form-check secondary-title text-dark">
          <input type="checkbox" checked={form.isPublished} onChange={update("isPublished")} /> Publish now (uncheck to save as draft)
        </label>

        <button type="submit" disabled={submitting} className="btn btn-primary text-light">
          {submitting ? "Saving…" : editing ? "Save Changes" : "Publish Post"}
        </button>
      </form>
    </section>
  );
};

export default CreatePost;
