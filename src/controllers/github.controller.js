const githubService = require("../services/github.service");
const { successResponse } = require("../utils/response.util");

const analyzeProfile = async (req, res, next) => {
    try {
        const { username } = req.params;
        const result = await githubService.analyzeProfile(username);

        return successResponse(res, 200, "GitHub profile analyzed successfully", result);
    } catch (error) {
        return next(error);
    }
};

const getAllAnalyzedProfiles = async (req, res, next) => {
    try {
        const profiles = await githubService.getAllAnalyzedProfiles();

        return successResponse(res, 200, "Analyzed profiles fetched successfully", profiles);
    } catch (error) {
        return next(error);
    }
};

const getAnalyzedProfileByUsername = async (req, res, next) => {
    try {
        const { username } = req.params;
        const profile = await githubService.getAnalyzedProfileByUsername(username);

        return successResponse(res, 200, "Analyzed profile fetched successfully", profile);
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    analyzeProfile,
    getAllAnalyzedProfiles,
    getAnalyzedProfileByUsername,
};
