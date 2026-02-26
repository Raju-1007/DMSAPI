const mongoose = require("mongoose");

const schoolSchema = new mongoose.Schema({
  name: { type: String, required: true },
  mandalId: { type: Number, required: true },
});

module.exports = mongoose.model("School", schoolSchema);
