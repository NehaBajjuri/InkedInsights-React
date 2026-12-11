import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWandMagicSparkles } from "@fortawesome/free-solid-svg-icons";
import api, { errorMessage } from "../api";

const AI_TIMEOUT = 180000; // drafting a full post can take a while

/** Writing assistant panel shown above the post editor. */
const AiAssistant = ({ form, setForm }) => {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notes, setNotes] = useState("");
  const [instruction, setInstruction] = useState("");
  const [suggestions, setSuggestions] = useState(null);
  const [previousContent, setPreviousContent] = useState(null);

  const run = async (action, body) => {
    setBusy(action);
    setError("");
    try {
      const res = await api.post("/ai/assist", { action, title: form.title, content: form.content, ...body }, { timeout: AI_TIMEOUT });
      return res.data;
    } catch (err) {
      setError(errorMessage(err, "The AI assistant couldn't help with that"));
      return null;
    } finally {
      setBusy("");
    }
  };

  const replaceContent = (content) => {
    setPreviousContent(form.content);
    setForm((f) => ({ ...f, content }));
  };

  const draft = async () => {
    if (form.content.trim() && !window.confirm("Replace the current content with an AI draft? You can undo this.")) return;
    const data = await run("draft", { notes, category: form.category });
    if (data) replaceContent(data.content);
  };

  const improve = async () => {
    const data = await run("improve", { instruction });
    if (data) replaceContent(data.content);
  };

  const suggest = async () => {
    const data = await run("suggest");
    if (data) setSuggestions(data);
  };

  const undo = () => {
    setForm((f) => ({ ...f, content: previousContent }));
    setPreviousContent(null);
  };

  const addTags = (tags) =>
    setForm((f) => {
      const current = f.tags.split(",").map((t) => t.trim()).filter(Boolean);
      return { ...f, tags: [...new Set([...current, ...tags])].join(", ") };
    });

  return (
    <div className="ai-box mb-3">
      <button type="button" className="link-button ai-box-title secondary-title" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <FontAwesomeIcon icon={faWandMagicSparkles} className="text-primary" /> AI writing assistant {open ? "▾" : "▸"}
      </button>

      {open && (
        <div className="ai-panel">
          <div className="ai-section">
            <p className="secondary-title text-dark m-0">
              <strong>Draft from notes</strong> <span className="text-secondary">(uses the title above, so fill that in first)</span>
            </p>
            <textarea
              className="form-control"
              rows={3}
              maxLength={4000}
              placeholder="Key points, places, experiences, opinions you want in the post…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <button type="button" className="btn btn-primary text-light btn-sm" onClick={draft} disabled={!!busy || !form.title.trim()}>
              {busy === "draft" ? "Writing draft…" : "Write a draft"}
            </button>
          </div>

          <div className="ai-section">
            <p className="secondary-title text-dark m-0">
              <strong>Improve writing</strong> <span className="text-secondary">(grammar, clarity and flow, keeping your voice)</span>
            </p>
            <input
              className="form-control"
              type="text"
              maxLength={300}
              placeholder="Optional: e.g. make it more concise, friendlier tone…"
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
            />
            <button type="button" className="btn btn-primary text-light btn-sm" onClick={improve} disabled={!!busy || !form.content.trim()}>
              {busy === "improve" ? "Improving…" : "Improve my content"}
            </button>
          </div>

          <div className="ai-section">
            <p className="secondary-title text-dark m-0">
              <strong>Suggest title, tags and category</strong>
            </p>
            <button type="button" className="btn btn-primary text-light btn-sm" onClick={suggest} disabled={!!busy || form.content.trim().length < 50}>
              {busy === "suggest" ? "Thinking…" : "Get suggestions"}
            </button>

            {suggestions && (
              <div className="ai-suggestions secondary-title">
                <p className="text-secondary m-0">Titles (click to use):</p>
                <div className="d-flex flex-wrap">
                  {suggestions.titles.map((t) => (
                    <button key={t} type="button" className="chip" onClick={() => setForm((f) => ({ ...f, title: t }))}>
                      {t}
                    </button>
                  ))}
                </div>
                <p className="text-secondary m-0">Tags:</p>
                <div className="d-flex flex-wrap">
                  {suggestions.tags.map((t) => (
                    <button key={t} type="button" className="chip" onClick={() => addTags([t])}>
                      #{t}
                    </button>
                  ))}
                  <button type="button" className="chip chip-primary" onClick={() => addTags(suggestions.tags)}>
                    Add all
                  </button>
                </div>
                <p className="text-secondary m-0">
                  Category:{" "}
                  <button type="button" className="chip" onClick={() => setForm((f) => ({ ...f, category: suggestions.category }))}>
                    {suggestions.category}
                  </button>
                </p>
                <p className="text-secondary m-0">Excerpt idea:</p>
                <p className="text-dark ai-excerpt">{suggestions.excerpt}</p>
              </div>
            )}
          </div>

          {previousContent !== null && (
            <p className="secondary-title text-dark">
              Content was replaced by the assistant.{" "}
              <button type="button" className="link-button text-primary" onClick={undo}>
                Undo
              </button>
            </p>
          )}
          {error && <p className="alert alert-error">{error}</p>}
          <p className="secondary-title text-secondary display-3 m-0">AI output can contain mistakes. Review it before publishing.</p>
        </div>
      )}
    </div>
  );
};

export default AiAssistant;
