import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../api";

const Login = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      setSubmitting(true);
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(errorMessage(err, "Login failed"));
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-form">
      <h2 className="text-title text-dark display-1 text-center mb-3">Login</h2>
      {error && <p className="alert alert-error text-center">{error}</p>}
      <form onSubmit={onSubmit}>
        <label className="form-label secondary-title text-dark">
          Email
          <input className="form-control" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="form-label secondary-title text-dark">
          Password
          <input
            className="form-control"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <button className="btn btn-primary text-light" type="submit" disabled={submitting}>
          {submitting ? "Signing in…" : "Login"}
        </button>
      </form>
      <p className="secondary-title text-secondary mt-2">
        New here?{" "}
        <Link to="/register" state={location.state} className="text-primary">
          Create an account
        </Link>
      </p>
    </section>
  );
};

export default Login;
