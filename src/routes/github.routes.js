const express = require("express");
const githubController = require("../controllers/github.controller");
const { validateUsername } = require("../middlewares/validate.middleware");

const router = express.Router();

router.get("/profiles", githubController.getAllAnalyzedProfiles);
router.get(
    "/profiles/:username",
    validateUsername,
    githubController.getAnalyzedProfileByUsername
);
router.get("/analyze/:username", validateUsername, githubController.analyzeProfile);

module.exports = router;
