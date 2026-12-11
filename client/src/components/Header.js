import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faSearch } from "@fortawesome/free-solid-svg-icons";
import { faFacebookF, faInstagram, faTwitter, faDribbble } from "@fortawesome/free-brands-svg-icons";
import { useAuth } from "../context/AuthContext";

const SOCIAL = [
  { icon: faFacebookF, href: "https://www.facebook.com", label: "Facebook" },
  { icon: faTwitter, href: "https://twitter.com", label: "Twitter" },
  { icon: faInstagram, href: "https://www.instagram.com", label: "Instagram" },
  { icon: faDribbble, href: "https://dribbble.com", label: "Dribbble" },
];

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  // Close the mobile menu on navigation.
  useEffect(() => setMenuOpen(false), [location.pathname, location.search]);

  const onSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/?search=${encodeURIComponent(q)}` : "/");
    setSearchOpen(false);
  };

  const collapseClass = `collapse${menuOpen ? " collapse-toggle" : ""}`;

  return (
    <header id="header" className="shadow bg-light sticky">
      <nav className="container navbar">
        <Link to="/" className="nav-brand text-dark">
          InkedInsights
        </Link>

        <button className="toggle-button" aria-label="Toggle menu" onClick={() => setMenuOpen((o) => !o)}>
          <span>
            <FontAwesomeIcon icon={faBars} />
          </span>
        </button>

        <div className={collapseClass}>
          <ul className="navbar-nav">
            <NavLink to="/" end className="nav-link">
              Home
            </NavLink>
            <NavLink to="/categories" className="nav-link">
              Categories
            </NavLink>
            <a href="#About" className="nav-link">
              About
            </a>
            <a href="#contact" className="nav-link">
              Contact
            </a>
            {user ? (
              <>
                <NavLink to="/create" className="nav-link">
                  Write
                </NavLink>
                <NavLink to="/my-posts" className="nav-link">
                  My Posts
                </NavLink>
                <button type="button" className="nav-link link-button" onClick={logout} title={`Signed in as ${user.name}`}>
                  Logout
                </button>
              </>
            ) : (
              <NavLink to="/login" className="nav-link">
                Login
              </NavLink>
            )}
          </ul>
        </div>

        <div className={collapseClass}>
          <ul className="navbar-nav">
            <div className="search-box">
              {searchOpen && (
                <form onSubmit={onSearch} className="search-form">
                  <input
                    autoFocus
                    type="search"
                    className="form-control search-input"
                    placeholder="Search posts…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </form>
              )}
              <button
                type="button"
                className="nav-link link-button"
                aria-label="search"
                onClick={(e) => (searchOpen && query.trim() ? onSearch(e) : setSearchOpen((o) => !o))}
              >
                <FontAwesomeIcon icon={faSearch} />
              </button>
            </div>
            {SOCIAL.map((s) => (
              <a key={s.label} href={s.href} className="nav-link" target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                <FontAwesomeIcon icon={s.icon} />
              </a>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Header;
