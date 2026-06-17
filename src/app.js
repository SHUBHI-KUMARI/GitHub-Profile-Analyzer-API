const express = require("express");
const cors = require("cors");
const githubRoutes = require("./routes/github.routes");
const { successResponse } = require("./utils/response.util");
const { notFoundHandler, errorHandler } = require("./middlewares/error.middleware");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (req, res) => {
    return successResponse(res, 200, "Server is running", {
        service: "GitHub Profile Analyzer API",
    });
});

app.use("/api/github", githubRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
