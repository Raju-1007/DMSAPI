const mongoose = require("mongoose");

const mandalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  districtId: { type: Number, required: true },
});

module.exports = mongoose.model("Mandal", mandalSchema);


