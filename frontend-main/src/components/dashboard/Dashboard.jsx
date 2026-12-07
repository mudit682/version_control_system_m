import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { RepoIcon } from "@primer/octicons-react";
import "./dashboard.css";
import Navbar from "../Navbar";

const formatUpdatedDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const RepositoryMeta = ({ repo }) => {
  const visibilityLabel =
    repo.visibility === true
      ? "Public"
      : repo.visibility === false
        ? "Private"
        : null;
  const updated = formatUpdatedDate(repo.updatedAt);

  if (!visibilityLabel && !updated) return null;

  return (
    <ul className="dashboard-repo-list__meta">
      {visibilityLabel ? (
        <li className="dashboard-repo-list__meta-item">
          <span className="dashboard-repo-list__visibility">
            {visibilityLabel}
          </span>
        </li>
      ) : null}
      {updated ? (
        <li className="dashboard-repo-list__meta-item">Updated {updated}</li>
      ) : null}
    </ul>
  );
};

const Dashboard = () => {
  const [repositories, setRepositories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestedRepositories, setSuggestedRepositories] = useState([]);
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    const userId = localStorage.getItem("userId");

    const fetchRepositories = async () => {
      try {
        const response = await fetch(
          `http://localhost:3002/repo/user/${userId}`
        );
        if (!response.ok) {
          setRepositories([]);
          return;
        }
        const data = await response.json();
        setRepositories(
          Array.isArray(data.repositories) ? data.repositories : []
        );
      } catch (err) {
        console.error("Error while fecthing repositories: ", err);
        setRepositories([]);
      }
    };

    const fetchSuggestedRepositories = async () => {
      try {
        const response = await fetch(`http://localhost:3002/repo/all`);
        const data = await response.json();
        setSuggestedRepositories(data);
        console.log(suggestedRepositories);
      } catch (err) {
        console.error("Error while fecthing repositories: ", err);
      }
    };

    fetchRepositories();
    fetchSuggestedRepositories();
  }, []);

  useEffect(() => {
    const repos = Array.isArray(repositories) ? repositories : [];
    if (searchQuery == "") {
      setSearchResults(repos);
    } else {
      const filteredRepo = repos.filter((repo) =>
        repo.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(filteredRepo);
    }
  }, [searchQuery, repositories]);

  const suggestedList = Array.isArray(suggestedRepositories)
    ? suggestedRepositories
    : [];
  const hasSearchQuery = searchQuery !== "";

  return (
    <div className="dashboard-page">
      <Navbar />
      <section id="dashboard" className="dashboard-layout">
        <aside className="dashboard-sidebar dashboard-sidebar--left">
          <h2 className="dashboard-sidebar__heading">Suggested repositories</h2>
          <div className="dashboard-sidebar__panel">
            {suggestedList.length === 0 ? (
              <p className="dashboard-sidebar__empty">
                No suggested repositories to show.
              </p>
            ) : (
              <ul className="dashboard-sidebar-list">
                {suggestedList.map((repo) => (
                  <li className="dashboard-sidebar-list__item" key={repo._id}>
                    <h3 className="dashboard-sidebar-list__name">{repo.name}</h3>
                    <p className="dashboard-sidebar-list__desc">
                      {repo.description || "No description provided."}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        <main className="dashboard-main">
          <div className="dashboard-main__header">
            <h1 className="dashboard-main__title">Your repositories</h1>
            <div id="search" className="dashboard-search">
              <input
                type="text"
                className="dashboard-search__input"
                value={searchQuery}
                placeholder="Find a repository…"
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Link to="/create" className="dashboard-new-repo-btn" id="dashboard-new-repo-btn">
              <RepoIcon size={16} />
              <span>New</span>
            </Link>
          </div>

          {searchResults.length === 0 ? (
            <div
              className={`dashboard-main__empty${
                hasSearchQuery ? " dashboard-main__empty--filter" : ""
              }`}
            >
              <p>
                {hasSearchQuery
                  ? "No repositories match your search."
                  : "You don't have any repositories yet."}
              </p>
              {!hasSearchQuery && (
                <Link to="/create" className="dashboard-empty-create-link" id="dashboard-empty-create-link">
                  Create a new repository
                </Link>
              )}
            </div>
          ) : (
            <ul className="dashboard-repo-list">
              {searchResults.map((repo) => (
                <li className="dashboard-repo-list__item" key={repo._id}>
                  <h2 className="dashboard-repo-list__name">{repo.name}</h2>
                  <p className="dashboard-repo-list__desc">
                    {repo.description || "No description provided."}
                  </p>
                  <RepositoryMeta repo={repo} />
                </li>
              ))}
            </ul>
          )}
        </main>

        <aside className="dashboard-sidebar dashboard-sidebar--right">
          <h2 className="dashboard-sidebar__heading">Upcoming events</h2>
          <div className="dashboard-sidebar__panel">
            <ul className="events-list">
              <li className="events-list__item">
                <p className="events-list__title">Tech Conference</p>
                <span className="events-list__date">Dec 15</span>
              </li>
              <li className="events-list__item">
                <p className="events-list__title">Developer Meetup</p>
                <span className="events-list__date">Dec 25</span>
              </li>
              <li className="events-list__item">
                <p className="events-list__title">React Summit</p>
                <span className="events-list__date">Jan 5</span>
              </li>
            </ul>
          </div>
        </aside>
      </section>
    </div>
  );
};

export default Dashboard;
