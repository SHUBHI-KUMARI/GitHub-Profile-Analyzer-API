CREATE DATABASE IF NOT EXISTS github_profile_analyzer
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE github_profile_analyzer;

CREATE TABLE IF NOT EXISTS github_users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    github_id BIGINT UNSIGNED NOT NULL UNIQUE,
    username VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(150),
    bio TEXT,
    company VARCHAR(150),
    location VARCHAR(150),
    blog VARCHAR(255),
    email VARCHAR(255),
    avatar_url VARCHAR(500),
    profile_url VARCHAR(500) NOT NULL,
    followers_count INT UNSIGNED NOT NULL DEFAULT 0,
    following_count INT UNSIGNED NOT NULL DEFAULT 0,
    public_repos_count INT UNSIGNED NOT NULL DEFAULT 0,
    public_gists_count INT UNSIGNED NOT NULL DEFAULT 0,
    github_created_at DATETIME NOT NULL,
    github_updated_at DATETIME,
    last_fetched_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_github_users_username (username),
    INDEX idx_github_users_github_id (github_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS profile_analyses (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    total_stars INT UNSIGNED NOT NULL DEFAULT 0,
    total_forks INT UNSIGNED NOT NULL DEFAULT 0,
    total_watchers INT UNSIGNED NOT NULL DEFAULT 0,
    original_repos_count INT UNSIGNED NOT NULL DEFAULT 0,
    forked_repos_count INT UNSIGNED NOT NULL DEFAULT 0,
    top_language VARCHAR(100),
    most_starred_repo VARCHAR(150),
    developer_score TINYINT UNSIGNED NOT NULL DEFAULT 0,
    profile_completeness_score TINYINT UNSIGNED NOT NULL DEFAULT 0,
    analyzed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_profile_analyses_user
        FOREIGN KEY (user_id)
        REFERENCES github_users (id)
        ON DELETE CASCADE,
    INDEX idx_profile_analyses_user_id (user_id),
    INDEX idx_profile_analyses_developer_score (developer_score)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS github_repositories (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    github_repo_id BIGINT UNSIGNED NOT NULL UNIQUE,
    user_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(150) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    description TEXT,
    repo_url VARCHAR(500) NOT NULL,
    primary_language VARCHAR(100),
    stars_count INT UNSIGNED NOT NULL DEFAULT 0,
    forks_count INT UNSIGNED NOT NULL DEFAULT 0,
    watchers_count INT UNSIGNED NOT NULL DEFAULT 0,
    open_issues_count INT UNSIGNED NOT NULL DEFAULT 0,
    is_fork BOOLEAN NOT NULL DEFAULT FALSE,
    is_private BOOLEAN NOT NULL DEFAULT FALSE,
    github_created_at DATETIME NOT NULL,
    github_updated_at DATETIME,
    github_pushed_at DATETIME,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_github_repositories_user
        FOREIGN KEY (user_id)
        REFERENCES github_users (id)
        ON DELETE CASCADE,
    INDEX idx_github_repositories_user_id (user_id),
    INDEX idx_github_repositories_language (primary_language),
    INDEX idx_github_repositories_stars (stars_count)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS repository_languages (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    repository_id BIGINT UNSIGNED NOT NULL,
    language_name VARCHAR(100) NOT NULL,
    bytes_of_code BIGINT UNSIGNED NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_repository_languages_repository
        FOREIGN KEY (repository_id)
        REFERENCES github_repositories (id)
        ON DELETE CASCADE,
    UNIQUE KEY unique_repository_language (repository_id, language_name),
    INDEX idx_repository_languages_language_name (language_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
