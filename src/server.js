const app = require("./app");
const env = require("./config/env.config");

app.listen(env.port, () => {
    console.log(`Server is running on port ${env.port}`);
});
