const { errorResponse } = require("../utils/response.util");

const validateUsername = (req, res, next) => {
    const { username } = req.params;
    const githubUsernamePattern = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

    if (!username || !githubUsernamePattern.test(username)) {
        return errorResponse(res, 400, "Please provide a valid GitHub username");
    }

    return next();
};

module.exports = {
    validateUsername,
};
