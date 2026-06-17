const db = require("../config/db.config");

const getCurrentDate = () => {
    return new Date();
};

const findUserByUsername = async (username) => {
    const [rows] = await db.execute(
        "SELECT * FROM github_users WHERE username = ? LIMIT 1",
        [username]
    );

    return rows[0] || null;
};

const upsertUser = async (connection, profile) => {
    const now = getCurrentDate();

    await connection.execute(
        `INSERT INTO github_users (
            github_id,
            username,
            name,
            bio,
            company,
            location,
            blog,
            email,
            avatar_url,
            profile_url,
            followers_count,
            following_count,
            public_repos_count,
            public_gists_count,
            github_created_at,
            github_updated_at,
            last_fetched_at,
            created_at,
            updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            username = VALUES(username),
            name = VALUES(name),
            bio = VALUES(bio),
            company = VALUES(company),
            location = VALUES(location),
            blog = VALUES(blog),
            email = VALUES(email),
            avatar_url = VALUES(avatar_url),
            profile_url = VALUES(profile_url),
            followers_count = VALUES(followers_count),
            following_count = VALUES(following_count),
            public_repos_count = VALUES(public_repos_count),
            public_gists_count = VALUES(public_gists_count),
            github_updated_at = VALUES(github_updated_at),
            last_fetched_at = VALUES(last_fetched_at),
            updated_at = VALUES(updated_at)`,
        [
            profile.githubId,
            profile.username,
            profile.name,
            profile.bio,
            profile.company,
            profile.location,
            profile.blog,
            profile.email,
            profile.avatarUrl,
            profile.profileUrl,
            profile.followersCount,
            profile.followingCount,
            profile.publicReposCount,
            profile.publicGistsCount,
            profile.githubCreatedAt,
            profile.githubUpdatedAt,
            now,
            now,
            now,
        ]
    );

    const [rows] = await connection.execute(
        "SELECT id FROM github_users WHERE github_id = ? LIMIT 1",
        [profile.githubId]
    );

    return rows[0].id;
};

const upsertRepository = async (connection, userId, repository) => {
    const now = getCurrentDate();

    await connection.execute(
        `INSERT INTO github_repositories (
            github_repo_id,
            user_id,
            name,
            full_name,
            description,
            repo_url,
            primary_language,
            stars_count,
            forks_count,
            watchers_count,
            open_issues_count,
            is_fork,
            is_private,
            github_created_at,
            github_updated_at,
            github_pushed_at,
            created_at,
            updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            user_id = VALUES(user_id),
            name = VALUES(name),
            full_name = VALUES(full_name),
            description = VALUES(description),
            repo_url = VALUES(repo_url),
            primary_language = VALUES(primary_language),
            stars_count = VALUES(stars_count),
            forks_count = VALUES(forks_count),
            watchers_count = VALUES(watchers_count),
            open_issues_count = VALUES(open_issues_count),
            is_fork = VALUES(is_fork),
            is_private = VALUES(is_private),
            github_updated_at = VALUES(github_updated_at),
            github_pushed_at = VALUES(github_pushed_at),
            updated_at = VALUES(updated_at)`,
        [
            repository.githubRepoId,
            userId,
            repository.name,
            repository.fullName,
            repository.description,
            repository.repoUrl,
            repository.primaryLanguage,
            repository.starsCount,
            repository.forksCount,
            repository.watchersCount,
            repository.openIssuesCount,
            repository.isFork,
            repository.isPrivate,
            repository.githubCreatedAt,
            repository.githubUpdatedAt,
            repository.githubPushedAt,
            now,
            now,
        ]
    );
};

const createAnalysis = async (connection, userId, analysis) => {
    const now = getCurrentDate();

    const [result] = await connection.execute(
        `INSERT INTO profile_analyses (
            user_id,
            total_stars,
            total_forks,
            total_watchers,
            original_repos_count,
            forked_repos_count,
            top_language,
            most_starred_repo,
            developer_score,
            profile_completeness_score,
            analyzed_at,
            created_at,
            updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            userId,
            analysis.totalStars,
            analysis.totalForks,
            analysis.totalWatchers,
            analysis.originalReposCount,
            analysis.forkedReposCount,
            analysis.topLanguage,
            analysis.mostStarredRepo,
            analysis.developerScore,
            analysis.profileCompletenessScore,
            now,
            now,
            now,
        ]
    );

    return result.insertId;
};

const saveAnalyzedProfile = async ({ profile, repositories, analysis }) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const userId = await upsertUser(connection, profile);

        for (const repository of repositories) {
            await upsertRepository(connection, userId, repository);
        }

        const analysisId = await createAnalysis(connection, userId, analysis);

        await connection.commit();

        return {
            userId,
            analysisId,
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const getAllAnalyzedProfiles = async () => {
    const [rows] = await db.execute(
        `SELECT
            users.id,
            users.github_id,
            users.username,
            users.name,
            users.avatar_url,
            users.profile_url,
            users.followers_count,
            users.following_count,
            users.public_repos_count,
            users.last_fetched_at,
            analysis.total_stars,
            analysis.total_forks,
            analysis.top_language,
            analysis.developer_score,
            analysis.profile_completeness_score,
            analysis.analyzed_at
        FROM github_users users
        LEFT JOIN profile_analyses analysis
            ON analysis.id = (
                SELECT latest.id
                FROM profile_analyses latest
                WHERE latest.user_id = users.id
                ORDER BY latest.analyzed_at DESC, latest.id DESC
                LIMIT 1
            )
        ORDER BY users.last_fetched_at DESC`
    );

    return rows;
};

const getAnalyzedProfileByUsername = async (username) => {
    const user = await findUserByUsername(username);

    if (!user) {
        return null;
    }

    const [analysisRows] = await db.execute(
        `SELECT *
        FROM profile_analyses
        WHERE user_id = ?
        ORDER BY analyzed_at DESC, id DESC
        LIMIT 1`,
        [user.id]
    );

    const [repositoryRows] = await db.execute(
        `SELECT *
        FROM github_repositories
        WHERE user_id = ?
        ORDER BY stars_count DESC, forks_count DESC, name ASC`,
        [user.id]
    );

    return {
        user,
        analysis: analysisRows[0] || null,
        repositories: repositoryRows,
    };
};

module.exports = {
    findUserByUsername,
    saveAnalyzedProfile,
    getAllAnalyzedProfiles,
    getAnalyzedProfileByUsername,
};
