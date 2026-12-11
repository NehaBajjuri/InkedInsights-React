import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";

import "./App.css";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Sidebar from "./components/Sidebar";
import BlogPost from "./components/blogpost";
import PostDetail from "./components/PostDetail";
import CreatePost from "./components/createpost";
import Categories from "./components/Categories";
import Login from "./components/Login";
import Register from "./components/Register";
import NotFound from "./components/NotFound";
import Profile from "./components/Profile";

function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <p className="text-center text-secondary secondary-title">Loading…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Header />
        <main id="site-main">
          <section className="container">
            <div className="layout-2 row">
              <div className="col-8">
                <Routes>
                  <Route path="/" element={<BlogPost />} />
                  <Route path="/category/:category" element={<BlogPost />} />
                  <Route path="/categories" element={<Categories />} />
                  <Route path="/post/:id" element={<PostDetail />} />
                  <Route
                    path="/create"
                    element={
                      <RequireAuth>
                        <CreatePost />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/edit/:id"
                    element={
                      <RequireAuth>
                        <CreatePost />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/my-posts"
                    element={
                      <RequireAuth>
                        <BlogPost mine />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <RequireAuth>
                        <Profile />
                      </RequireAuth>
                    }
                  />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </div>
              <div className="col-4">
                <Sidebar />
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
