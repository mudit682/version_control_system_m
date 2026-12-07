import React from "react";
import { Link } from "react-router-dom";
import "./navbar.css";

const GITHUB_MARK =
  "https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png";

const Navbar = () => {
  return (
    <header className="gh-header">
      <div className="gh-header__container">
        <nav className="gh-header__nav" aria-label="Global">
          <Link to="/" className="gh-header__brand">
            <img
              className="gh-header__logo"
              src={GITHUB_MARK}
              alt=""
              width={32}
              height={32}
            />
            <span className="gh-header__wordmark">GitHub</span>
          </Link>
          <div className="gh-header__actions">
            <Link to="/create" className="gh-header__link">
              Create a Repository
            </Link>
            <Link to="/profile" className="gh-header__link">
              Profile
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
