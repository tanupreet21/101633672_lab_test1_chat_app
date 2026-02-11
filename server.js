require("dotenv").config();
const express = require("express");
const http = require("http");

const connectDb = require("./config/db");

const app = express();
const server = http.createServer(app);

app.use(express.json());



const PORT = process.env.PORT || 3000;
(async () => {
    await connectDb(process.env.DB_URL);
    server.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    })
})();