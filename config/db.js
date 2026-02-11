const mongoose = require("mongoose");

async function connectDb(uri) {
    try {
        await mongoose.connect(uri);
        console.log("MongoDb connected!");
    } catch (err) {
        console.log("MongoDb connection error: ", err.message);
        process.exit(1);
    }
}

module.exports = connectDb;