import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "react-router-dom";
import { faMapMarkerAlt, faMobile, faEnvelope } from "@fortawesome/free-solid-svg-icons";
import { faFacebookF, faTwitter, faInstagram, faDribbble } from "@fortawesome/free-brands-svg-icons";
import useApi from "../hooks/useApi";
import { formatDate } from "../utils/format";
import { CATEGORIES } from "./createpost";

const SOCIAL = [
  { icon: faFacebookF, href: "https://www.facebook.com", label: "Facebook" },
  { icon: faTwitter, href: "https://twitter.com", label: "Twitter" },
  { icon: faInstagram, href: "https://www.instagram.com", label: "Instagram" },
  { icon: faDribbble, href: "https://dribbble.com", label: "Dribbble" },
];

const Footer = () => {
  const latest = useApi("/posts", { limit: 3 });

  return (
    <footer id="footer">
      <div className="container">
        <div className="row mb-3">
          <div className="col-3">
            <h2 id="About" className="footer-title secondary-title">
              About Us
            </h2>
            <div className="secondary-title text-secondary">
              <p className="mt-2">
                Welcome to Inked Insights, your go-to destination for insightful and engaging content on food, travel,
                technology, and many more. Our mission is to empower and inspire readers by delivering high-quality articles
                that inform, entertain, and provoke thoughtful discussions.
              </p>
              <address>
                <FontAwesomeIcon icon={faMapMarkerAlt} className="text-primary" /> Hyderabad
              </address>
              <div className="phone">
                <FontAwesomeIcon icon={faMobile} className="text-primary" /> 123-456-789
              </div>
              <div className="email">
                <FontAwesomeIcon icon={faEnvelope} className="text-primary" />{" "}
                <a href="mailto:inkedinsights@gmail.com" className="text-secondary">
                  inkedinsights@gmail.com
                </a>
              </div>
            </div>
          </div>
          <div className="col-3">
            <h2 className="footer-title secondary-title">Feature Post</h2>
            <div className="feature-post">
              {latest.data?.posts?.map((post) => (
                <div className="flex-item" key={post.id}>
                  <Link to={`/post/${post.id}`} className="text-title display-2 text-dark">
                    {post.title}
                  </Link>
                  <p className="secondary-title text-secondary display-3 m-0">{formatDate(post.createdAt)}</p>
                </div>
              ))}
              {latest.data?.posts?.length === 0 && <p className="secondary-title text-secondary">No posts yet.</p>}
            </div>
          </div>
          <div className="col-3">
            <h2 className="footer-title secondary-title">Tags</h2>
            <div className="tags" id="contact">
              <div className="d-flex flex-wrap">
                {CATEGORIES.map((c) => (
                  <Link key={c} to={`/category/${c.toLowerCase()}`} className="nav-link btn bg-light">
                    {c}
                  </Link>
                ))}
              </div>
            </div>
            <h2 className="footer-title secondary-title mt-2">Social</h2>
            <div className="tags social">
              <div className="d-flex flex-wrap">
                {SOCIAL.map((s) => (
                  <a key={s.label} href={s.href} className="nav-link btn bg-light" target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                    <FontAwesomeIcon icon={s.icon} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="copyrights">
          <p className="text-center text-secondary display-2">
            © {new Date().getFullYear()}{" "}
            <Link to="/" className="text-primary">
              InkedInsights
            </Link>{" "}
            - Personal Blog Theme. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
