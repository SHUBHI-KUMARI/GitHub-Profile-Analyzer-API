const dotenv = require("dotenv");

dotenv.config({ quiet: true });

const env = {
    port: process.env.PORT || 5000,
    nodeEnv: process.env.NODE_ENV || "development",
    database: {
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        name: process.env.DB_NAME || "github_profile_analyzer",
    },
    github: {
        token: process.env.GITHUB_TOKEN || "",
        baseUrl: process.env.GITHUB_API_BASE_URL || "https://api.github.com",
    },
};

module.exports = env;
