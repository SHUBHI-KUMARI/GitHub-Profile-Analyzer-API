# GitHub Profile Analyzer API

GitHub Profile Analyzer API is a Node.js and Express.js backend project that fetches public GitHub profile data using a username, analyzes useful developer insights, stores the results in MySQL, and exposes APIs to read the saved analysis.

This project follows a professional MVC-style architecture so the code remains clean, scalable, and easy to understand.

## Tech Stack

- Node.js
- Express.js
- MySQL
- MySQL 5.5 compatible SQL
- GitHub Public API
- Axios
- dotenv
- mysql2

## Important Database Note

This project is designed to work with MySQL 5.5.

That decision was made because the free database hosting website used for deployment only supported MySQL 5.5. Because of this, the database schema and Node.js insert/update logic avoid newer timestamp behavior that can cause deployment errors on MySQL 5.5.

In the Node.js code, date values such as `created_at`, `updated_at`, `last_fetched_at`, and `analyzed_at` are passed explicitly during insert/update operations instead of depending on newer MySQL automatic timestamp features.

## Project Features

- Fetch public GitHub profile data by username.
- Fetch public repositories of the GitHub user.
- Store profile information in MySQL.
- Store repository information in MySQL.
- Store analysis results in MySQL.
- Fetch all stored analyzed profiles.
- Fetch one stored analyzed profile by username.
- Validate GitHub usernames before processing requests.
- Return consistent success and error responses.

## Stored Insights

The API stores and analyzes useful GitHub profile information such as:

- GitHub username
- Name, bio, company, location, blog, avatar URL
- Followers count
- Following count
- Public repository count
- Public gist count
- Total stars across repositories
- Total forks across repositories
- Total watchers across repositories
- Original repositories count
- Forked repositories count
- Top programming language
- Most starred repository
- Developer score
- Profile completeness score

## Folder Structure

```text
github-profile-analyzer-api/
|
|-- database/
|   |-- schema.sql
|
|-- src/
|   |-- config/
|   |   |-- db.config.js
|   |   |-- env.config.js
|   |
|   |-- controllers/
|   |   |-- github.controller.js
|   |
|   |-- middlewares/
|   |   |-- error.middleware.js
|   |   |-- validate.middleware.js
|   |
|   |-- models/
|   |   |-- github.model.js
|   |
|   |-- routes/
|   |   |-- github.routes.js
|   |
|   |-- services/
|   |   |-- github.service.js
|   |
|   |-- utils/
|   |   |-- githubApi.util.js
|   |   |-- response.util.js
|   |
|   |-- app.js
|   |-- server.js
|
|-- package.json
|-- README.md
```

## Folder Explanation

### `database/`

Contains the SQL schema used to create the required MySQL tables.

### `src/config/`

Contains configuration files.

- `env.config.js` loads environment variables.
- `db.config.js` creates the MySQL connection pool.

### `src/routes/`

Defines API endpoints and sends each request to the correct controller.

### `src/controllers/`

Handles request and response logic. Controllers receive data from routes, call services, and return JSON responses.

### `src/services/`

Contains business logic. This layer fetches GitHub data, calculates insights, and asks the model layer to save or read data.

### `src/models/`

Contains database logic. This layer directly communicates with MySQL.

### `src/middlewares/`

Contains reusable request handlers such as validation and error handling.

### `src/utils/`

Contains helper utilities such as the GitHub Axios client and common response formatters.

### `src/app.js`

Creates and configures the Express app.

### `src/server.js`

Starts the server.

## Request Flow

```text
Client
  |
Route
  |
Controller
  |
Service
  |
GitHub Public API
  |
Service
  |
Model
  |
MySQL Database
  |
JSON Response
```

Example:

```text
GET /api/github/analyze/octocat
```

The API receives `octocat`, fetches data from GitHub, calculates insights, stores everything in MySQL, and returns the analyzed data.

## API Endpoints

### Health Check

```http
GET /health
```

Checks whether the server is running.

### Analyze GitHub Profile

```http
GET /api/github/analyze/:username
```

Fetches public GitHub data, analyzes the profile, stores the result in MySQL, and returns the analysis.

Example:

```http
GET /api/github/analyze/octocat
```

### Get All Analyzed Profiles

```http
GET /api/github/profiles
```

Returns all profiles that have already been analyzed and stored in the database.

### Get One Analyzed Profile

```http
GET /api/github/profiles/:username
```

Returns one stored analyzed profile by GitHub username.

Example:

```http
GET /api/github/profiles/octocat
```

## Setup Instructions

### 1. Clone The Project

```bash
git clone https://github.com/SHUBHI-KUMARI/GitHub-Profile-Analyzer-API.git
cd GitHub-Profile-Analyzer-API
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Create Environment File

Create a `.env` file in the project root.

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=your_database_name

GITHUB_TOKEN=
GITHUB_API_BASE_URL=https://api.github.com
```

`GITHUB_TOKEN` is optional for public data, but recommended because GitHub allows more requests when a token is used.

### 4. Create Database Tables

First, make sure your MySQL database exists. If you are using a hosted free database, use the database name provided by that hosting service.

Then run:

```bash
mysql -h YOUR_DB_HOST -u YOUR_DB_USER -p YOUR_DB_NAME < database/schema.sql
```

Example:

```bash
mysql -h sql-host.example.com -u sql_user -p sql12830741 < database/schema.sql
```

After importing the schema, your database should contain these tables:

```text
github_users
profile_analyses
github_repositories
repository_languages
```

### 5. Start The Server

For development:

```bash
npm run dev
```

For production:

```bash
npm start
```

The server will run on:

```text
http://localhost:5000
```

## Example Usage

Analyze and store a GitHub profile:

```bash
curl http://localhost:5000/api/github/analyze/octocat
```

Fetch all stored profiles:

```bash
curl http://localhost:5000/api/github/profiles
```

Fetch one stored profile:

```bash
curl http://localhost:5000/api/github/profiles/octocat
```

## Database Tables

### `github_users`

Stores GitHub profile details such as username, GitHub ID, followers, following, public repos, avatar URL, and profile URL.

### `github_repositories`

Stores public repository details such as repository name, language, stars, forks, watchers, and GitHub URLs.

### `profile_analyses`

Stores calculated analysis results such as total stars, total forks, top language, developer score, and profile completeness score.

### `repository_languages`

Stores language-level repository information. This table is included for future improvement if detailed language breakdown is added.

## Architecture

This project uses MVC with a service layer:

```text
Route -> Controller -> Service -> Model -> Database
```

- Route decides which controller should handle the request.
- Controller handles request and response.
- Service contains business logic.
- Model talks to MySQL.
- Database stores the final data.

This structure is commonly used in companies because it keeps code organized, easier to debug, easier to test, and easier for teams to work on together.

## Notes For Deployment

- Use MySQL 5.5 compatible schema and date handling.
- Set all required environment variables on the hosting platform.
- Make sure the database tables are created before calling the analysis API.
- If GitHub rate limits requests, add a `GITHUB_TOKEN`.
- Confirm that the deployed server can connect to the hosted MySQL database.

## Current Limitations

- The API currently stores repository summary data, not detailed language byte breakdown.
- GitHub API rate limits can affect requests if no token is configured.
- The project is backend-only and does not include a frontend.
