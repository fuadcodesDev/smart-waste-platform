const mongoose = require("mongoose");

// Better Auth owns this collection. We only read and update it from Express.
const userSchema = new mongoose.Schema({}, { strict: false, collection: "user" });

module.exports = mongoose.models.User || mongoose.model("User", userSchema);