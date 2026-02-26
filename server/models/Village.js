const mongoose = require("mongoose");

const villageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  mandalId: { type: Number, required: true },
});

module.exports = mongoose.model("Village", villageSchema);
