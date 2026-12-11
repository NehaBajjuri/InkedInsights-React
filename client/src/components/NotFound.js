import { Link } from "react-router-dom";

const NotFound = () => (
  <section className="text-center secondary-title">
    <h2 className="text-title text-dark display-1">Page not found</h2>
    <p className="text-secondary">The page you're looking for doesn't exist.</p>
    <Link to="/" className="text-primary">
      ← Back to home
    </Link>
  </section>
);

export default NotFound;
