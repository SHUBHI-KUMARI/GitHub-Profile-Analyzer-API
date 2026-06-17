const githubModel = require("../models/github.model");
const githubApi = require("../utils/githubApi.util");

const toMysqlDate = (value) => {
    if (!value) {
        return null;
    }

    return new Date(value).toISOString().slice(0, 19).replace("T", " ");
};

const createHttpError = (statusCode, message) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const fetchGithubProfile = async (username) => {
    try {
        const response = await githubApi.get(`/users/${username}`);
        return response.data;
    } catch (error) {
        if (error.response?.status === 404) {
            throw createHttpError(404, "GitHub user not found");
        }

        throw createHttpError(502, "Unable to fetch GitHub profile right now");
    }
};

const fetchGithubRepositories = async (username) => {
    const repositories = [];
    let page = 1;
    const perPage = 100;

    while (page <= 10) {
        const response = await githubApi.get(`/users/${username}/repos`, {
            params: {
                per_page: perPage,
                page,
                sort: "updated",
                direction: "desc",
            },
        });

        repositories.push(...response.data);

        if (response.data.length < perPage) {
            break;
        }

        page += 1;
    }

    return repositories;
};

const mapProfile = (profile) => {
    return {
        githubId: profile.id,
        username: profile.login,
        name: profile.name,
        bio: profile.bio,
        company: profile.company,
        location: profile.location,
        blog: profile.blog,
        email: profile.email,
        avatarUrl: profile.avatar_url,
        profileUrl: profile.html_url,
        followersCount: profile.followers,
        followingCount: profile.following,
        publicReposCount: profile.public_repos,
        publicGistsCount: profile.public_gists,
        githubCreatedAt: toMysqlDate(profile.created_at),
        githubUpdatedAt: toMysqlDate(profile.updated_at),
    };
};

const mapRepository = (repository) => {
    return {
        githubRepoId: repository.id,
        name: repository.name,
        fullName: repository.full_name,
        description: repository.description,
        repoUrl: repository.html_url,
        primaryLanguage: repository.language,
        starsCount: repository.stargazers_count,
        forksCount: repository.forks_count,
        watchersCount: repository.watchers_count,
        openIssuesCount: repository.open_issues_count,
        isFork: repository.fork,
        isPrivate: repository.private,
        githubCreatedAt: toMysqlDate(repository.created_at),
        githubUpdatedAt: toMysqlDate(repository.updated_at),
        githubPushedAt: toMysqlDate(repository.pushed_at),
    };
};

const calculateProfileCompletenessScore = (profile) => {
    const fields = [
        profile.name,
        profile.bio,
        profile.company,
        profile.location,
        profile.blog,
        profile.avatar_url,
    ];

    const completedFields = fields.filter(Boolean).length;

    return Math.round((completedFields / fields.length) * 100);
};

const getTopLanguage = (repositories) => {
    const languageStats = repositories.reduce((stats, repository) => {
        if (!repository.language) {
            return stats;
        }

        stats[repository.language] = (stats[repository.language] || 0) + 1;
        return stats;
    }, {});

    const sortedLanguages = Object.entries(languageStats).sort((first, second) => {
        return second[1] - first[1];
    });

    return sortedLanguages[0]?.[0] || null;
};

const calculateDeveloperScore = (profile, repositories, analysis) => {
    const repositoryScore = Math.min(profile.public_repos, 30);
    const followerScore = Math.min(profile.followers, 30);
    const starScore = Math.min(analysis.totalStars, 30);
    const completenessScore = Math.round(analysis.profileCompletenessScore * 0.1);

    return Math.min(
        100,
        repositoryScore + followerScore + starScore + completenessScore
    );
};

const analyzeRepositories = (profile, repositories) => {
    const totalStars = repositories.reduce((total, repo) => {
        return total + repo.stargazers_count;
    }, 0);

    const totalForks = repositories.reduce((total, repo) => {
        return total + repo.forks_count;
    }, 0);

    const totalWatchers = repositories.reduce((total, repo) => {
        return total + repo.watchers_count;
    }, 0);

    const originalReposCount = repositories.filter((repo) => !repo.fork).length;
    const forkedReposCount = repositories.filter((repo) => repo.fork).length;
    const mostStarredRepo = [...repositories].sort((first, second) => {
        return second.stargazers_count - first.stargazers_count;
    })[0];

    const analysis = {
        totalStars,
        totalForks,
        totalWatchers,
        originalReposCount,
        forkedReposCount,
        topLanguage: getTopLanguage(repositories),
        mostStarredRepo: mostStarredRepo?.name || null,
        developerScore: 0,
        profileCompletenessScore: calculateProfileCompletenessScore(profile),
    };

    analysis.developerScore = calculateDeveloperScore(profile, repositories, analysis);

    return analysis;
};

const analyzeProfile = async (username) => {
    const profile = await fetchGithubProfile(username);
    const repositories = await fetchGithubRepositories(profile.login);
    const analysis = analyzeRepositories(profile, repositories);

    const mappedProfile = mapProfile(profile);
    const mappedRepositories = repositories.map(mapRepository);

    await githubModel.saveAnalyzedProfile({
        profile: mappedProfile,
        repositories: mappedRepositories,
        analysis,
    });

    return {
        profile: mappedProfile,
        analysis,
        repositories: mappedRepositories,
    };
};

const getAllAnalyzedProfiles = async () => {
    return githubModel.getAllAnalyzedProfiles();
};

const getAnalyzedProfileByUsername = async (username) => {
    const profile = await githubModel.getAnalyzedProfileByUsername(username);

    if (!profile) {
        throw createHttpError(404, "Analyzed profile not found");
    }

    return profile;
};

module.exports = {
    analyzeProfile,
    getAllAnalyzedProfiles,
    getAnalyzedProfileByUsername,
};
