import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import Navbar from "../Navbar";
import {
  RepoIcon,
  LockIcon,
  GlobeIcon,
  CheckIcon,
  AlertIcon,
  InfoIcon,
  BookIcon,
} from "@primer/octicons-react";
import { useAuth } from "../../authContext";
import "./createRepo.css";

const NAME_SUGGESTIONS = [
  "legendary-umbrella",
  "crispy-octo-winner",
  "vibrant-engine",
  "cosmic-nexus",
  "stellar-canvas",
  "agile-spork",
  "super-duper-app",
  "fluffy-potato",
];

const CreateRepo = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [username, setUsername] = useState("owner");
  const [repoName, setRepoName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState("public"); // "public" | "private"
  const [addReadme, setAddReadme] = useState(false);
  const [addGitignore, setAddGitignore] = useState(false);

  const [suggestion, setSuggestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const userId = currentUser || localStorage.getItem("userId");

  // Pick random suggestion
  useEffect(() => {
    const randomPick =
      NAME_SUGGESTIONS[Math.floor(Math.random() * NAME_SUGGESTIONS.length)];
    setSuggestion(randomPick);
  }, []);

  // Fetch current user details to show real username and avatar
  useEffect(() => {
    const fetchUser = async () => {
      if (!userId) return;
      try {
        const res = await axios.get(`http://localhost:3002/userProfile/${userId}`);
        if (res.data && res.data.username) {
          setUsername(res.data.username);
        }
      } catch (err) {
        console.warn("Could not load user profile:", err);
      }
    };
    fetchUser();
  }, [userId]);

  // Clean and format repo name as user types
  const handleNameChange = (e) => {
    const value = e.target.value.replace(/\s+/g, "-");
    setRepoName(value);
    if (errorMessage) setErrorMessage("");
  };

  const applySuggestion = () => {
    setRepoName(suggestion);
    if (errorMessage) setErrorMessage("");
  };

  const isValidName = repoName.trim().length > 0 && /^[a-zA-Z0-9._-]+$/.test(repoName.trim());

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedName = repoName.trim();
    if (!trimmedName) {
      setErrorMessage("Please enter a repository name.");
      return;
    }

    if (!isValidName) {
      setErrorMessage(
        "Repository name may only contain alphanumeric characters, hyphens, periods, or underscores."
      );
      return;
    }

    if (!userId) {
      setErrorMessage("User session not found. Please log in again.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    // Build initial content
    const initialContent = [];
    if (addReadme) {
      initialContent.push("README.md");
    }
    if (addGitignore) {
      initialContent.push(".gitignore");
    }

    const payload = {
      owner: userId,
      name: trimmedName,
      description: description.trim(),
      visibility: visibility === "public",
      content: initialContent,
      issues: [],
    };

    try {
      const response = await axios.post("http://localhost:3002/repo/create", payload);

      if (response.status === 201 || response.status === 200) {
        setSuccessMessage(`Repository '${trimmedName}' created successfully!`);
        setTimeout(() => {
          navigate("/");
        }, 1200);
      }
    } catch (err) {
      console.error("Repository creation failed:", err);
      if (err.response && err.response.data && err.response.data.error) {
        setErrorMessage(err.response.data.error);
      } else if (err.response && err.response.status === 409) {
        setErrorMessage(`Repository '${trimmedName}' already exists.`);
      } else {
        setErrorMessage("An unexpected error occurred while creating the repository. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-repo-page">
      <Navbar />

      <main className="create-repo-main">
        <div className="create-repo-container">
          <header className="create-repo-header">
            <div className="create-repo-header__title-row">
              <RepoIcon size={24} className="create-repo-header__icon" />
              <h1 className="create-repo-header__title">Create a new repository</h1>
            </div>
            <p className="create-repo-header__desc">
              A repository contains all project files, including the revision history.
              Already have a project repository elsewhere?{" "}
              <Link to="/" className="create-repo-link">
                Import a repository.
              </Link>
            </p>
            <p className="create-repo-header__required-note">
              Required fields are marked with an asterisk (*).
            </p>
          </header>

          <hr className="create-repo-divider" />

          {errorMessage && (
            <div className="create-repo-alert create-repo-alert--error" role="alert">
              <AlertIcon size={16} className="create-repo-alert__icon" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="create-repo-alert create-repo-alert--success" role="alert">
              <CheckIcon size={16} className="create-repo-alert__icon" />
              <span>{successMessage}</span>
            </div>
          )}

          <form className="create-repo-form" onSubmit={handleSubmit}>
            {/* Owner / Name inputs */}
            <div className="create-repo-naming-section">
              <div className="create-repo-naming-row">
                <div className="create-repo-field create-repo-field--owner">
                  <label className="create-repo-label" htmlFor="owner-display">
                    Owner <span className="create-repo-req">*</span>
                  </label>
                  <div className="create-repo-owner-badge" id="owner-display">
                    <span className="create-repo-owner-avatar" aria-hidden="true">
                      {username.charAt(0).toUpperCase()}
                    </span>
                    <span className="create-repo-owner-name">{username}</span>
                  </div>
                </div>

                <span className="create-repo-slash" aria-hidden="true">
                  /
                </span>

                <div className="create-repo-field create-repo-field--name">
                  <label className="create-repo-label" htmlFor="repository-name">
                    Repository name <span className="create-repo-req">*</span>
                  </label>
                  <div className="create-repo-input-wrapper">
                    <input
                      id="repository-name"
                      type="text"
                      className={`create-repo-input ${
                        repoName && !isValidName ? "create-repo-input--invalid" : ""
                      } ${repoName && isValidName ? "create-repo-input--valid" : ""}`}
                      value={repoName}
                      onChange={handleNameChange}
                      placeholder="e.g. my-awesome-project"
                      autoFocus
                      required
                    />
                    {repoName && isValidName && (
                      <span className="create-repo-input-badge" title="Valid name">
                        <CheckIcon size={16} fill="#1a7f37" />
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="create-repo-help-text">
                <span>
                  Great repository names are short and memorable. Need inspiration? How about{" "}
                  <button
                    type="button"
                    className="create-repo-suggestion-btn"
                    onClick={applySuggestion}
                  >
                    {suggestion}
                  </button>
                  ?
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="create-repo-field create-repo-field--desc">
              <label className="create-repo-label" htmlFor="repository-desc">
                Description <span className="create-repo-optional">(optional)</span>
              </label>
              <input
                id="repository-desc"
                type="text"
                className="create-repo-input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description of your project"
              />
            </div>

            <hr className="create-repo-divider" />

            {/* Visibility Selector */}
            <fieldset className="create-repo-fieldset">
              <legend className="create-repo-legend sr-only">Repository Visibility</legend>

              <label
                className={`create-repo-visibility-card ${
                  visibility === "public" ? "create-repo-visibility-card--selected" : ""
                }`}
                htmlFor="visibility-public"
              >
                <div className="create-repo-visibility-radio">
                  <input
                    type="radio"
                    id="visibility-public"
                    name="visibility"
                    value="public"
                    checked={visibility === "public"}
                    onChange={(e) => setVisibility(e.target.value)}
                  />
                </div>
                <div className="create-repo-visibility-icon">
                  <GlobeIcon size={24} />
                </div>
                <div className="create-repo-visibility-content">
                  <div className="create-repo-visibility-title">Public</div>
                  <div className="create-repo-visibility-desc">
                    Anyone on the internet can see this repository. You choose who can commit.
                  </div>
                </div>
              </label>

              <label
                className={`create-repo-visibility-card ${
                  visibility === "private" ? "create-repo-visibility-card--selected" : ""
                }`}
                htmlFor="visibility-private"
              >
                <div className="create-repo-visibility-radio">
                  <input
                    type="radio"
                    id="visibility-private"
                    name="visibility"
                    value="private"
                    checked={visibility === "private"}
                    onChange={(e) => setVisibility(e.target.value)}
                  />
                </div>
                <div className="create-repo-visibility-icon">
                  <LockIcon size={24} />
                </div>
                <div className="create-repo-visibility-content">
                  <div className="create-repo-visibility-title">Private</div>
                  <div className="create-repo-visibility-desc">
                    You choose who can see and commit to this repository.
                  </div>
                </div>
              </label>
            </fieldset>

            <hr className="create-repo-divider" />

            {/* Initialize Repository Section */}
            <div className="create-repo-init-section">
              <h2 className="create-repo-init-title">Initialize this repository with:</h2>
              <p className="create-repo-init-subtitle">
                Skip this step if you're importing an existing repository.
              </p>

              <div className="create-repo-checkbox-group">
                <label className="create-repo-checkbox-row" htmlFor="init-readme">
                  <input
                    type="checkbox"
                    id="init-readme"
                    className="create-repo-checkbox"
                    checked={addReadme}
                    onChange={(e) => setAddReadme(e.target.checked)}
                  />
                  <div className="create-repo-checkbox-label">
                    <span className="create-repo-checkbox-title">Add a README file</span>
                    <span className="create-repo-checkbox-desc">
                      This is where you can write a long description for your project.
                    </span>
                  </div>
                </label>

                <label className="create-repo-checkbox-row" htmlFor="init-gitignore">
                  <input
                    type="checkbox"
                    id="init-gitignore"
                    className="create-repo-checkbox"
                    checked={addGitignore}
                    onChange={(e) => setAddGitignore(e.target.checked)}
                  />
                  <div className="create-repo-checkbox-label">
                    <span className="create-repo-checkbox-title">Add .gitignore</span>
                    <span className="create-repo-checkbox-desc">
                      Choose which files not to track from common templates.
                    </span>
                  </div>
                </label>
              </div>
            </div>

            <hr className="create-repo-divider" />

            {/* Action Buttons */}
            <div className="create-repo-actions">
              <button
                type="submit"
                id="create-repo-submit"
                className="create-repo-btn create-repo-btn--primary"
                disabled={loading || !repoName.trim()}
              >
                {loading ? "Creating repository…" : "Create repository"}
              </button>

              <Link
                to="/"
                id="create-repo-cancel"
                className="create-repo-btn create-repo-btn--secondary"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default CreateRepo;
