import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../api";

const Register = () => {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) return setError("Password must be at least 8 characters");
    try {
      setSubmitting(true);
      await register(form.name, form.email, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(errorMessage(err, "Registration failed"));
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-form">
      <h2 className="text-title text-dark display-1 text-center mb-3">Create an Account</h2>
      {error && <p className="alert alert-error text-center">{error}</p>}
      <form onSubmit={onSubmit}>
        <label className="form-label secondary-title text-dark">
          Name
          <input className="form-control" type="text" autoComplete="name" value={form.name} onChange={update("name")} required />
        </label>
        <label className="form-label secondary-title text-dark">
          Email
          <input className="form-control" type="email" autoComplete="email" value={form.email} onChange={update("email")} required />
        </label>
        <label className="form-label secondary-title text-dark">
          Password <span className="text-secondary">(min 8 characters)</span>
          <input
            className="form-control"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={form.password}
            onChange={update("password")}
            required
          />
        </label>
        <button className="btn btn-primary text-light" type="submit" disabled={submitting}>
          {submitting ? "Creating account…" : "Register"}
        </button>
      </form>
      <p className="secondary-title text-secondary mt-2">
        Already have an account?{" "}
        <Link to="/login" state={location.state} className="text-primary">
          Login
        </Link>
      </p>
    </section>
  );
};

export default Register;
