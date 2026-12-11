import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../api";

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await updateProfile({ name, bio });
      setMessage("Profile saved.");
    } catch (err) {
      setError(errorMessage(err, "Couldn't save your profile"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="auth-form">
      <h2 className="text-title text-dark display-1 text-center mb-3">Your Profile</h2>
      {error && <p className="alert alert-error text-center">{error}</p>}
      {message && <p className="alert alert-success text-center">{message}</p>}
      <form onSubmit={onSubmit}>
        <label className="form-label secondary-title text-dark">
          Name
          <input className="form-control" type="text" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="form-label secondary-title text-dark">
          Email
          <input className="form-control" type="email" value={user.email} disabled />
        </label>
        <label className="form-label secondary-title text-dark">
          Bio <span className="text-secondary">(shown under your posts)</span>
          <textarea className="form-control" rows={4} maxLength={300} value={bio} onChange={(e) => setBio(e.target.value)} />
        </label>
        <button className="btn btn-primary text-light" type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save Profile"}
        </button>
      </form>
      <p className="secondary-title mt-2">
        <Link to="/my-posts" className="text-primary">
          View my posts →
        </Link>
      </p>
    </section>
  );
};

export default Profile;
