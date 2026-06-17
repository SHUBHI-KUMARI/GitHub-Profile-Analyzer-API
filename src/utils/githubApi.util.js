const axios = require("axios");
const env = require("../config/env.config");

const githubApi = axios.create({
    baseURL: env.github.baseUrl,
    headers: {
        Accept: "application/vnd.github+json",
        ...(env.github.token && { Authorization: `Bearer ${env.github.token}` }),
    },
});

module.exports = githubApi;
