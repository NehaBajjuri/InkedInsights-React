import useApi from "../hooks/useApi";
import { CategoryLinks } from "./Sidebar";

const Categories = () => {
  const { data, loading, error, reload } = useApi("/posts/categories");

  return (
    <section className="category-list">
      <h2 className="text-title text-dark display-1 text-center mb-3">All Categories</h2>
      {loading && <p className="text-center text-secondary secondary-title">Loading…</p>}
      {error && (
        <div className="alert alert-error text-center">
          <p>{error}</p>
          <button className="btn btn-primary text-light" onClick={reload}>
            Try again
          </button>
        </div>
      )}
      {data && <CategoryLinks categories={data} />}
    </section>
  );
};

export default Categories;
