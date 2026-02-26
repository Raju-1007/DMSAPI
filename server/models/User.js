const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },

    role: {
      type: String,
      enum: ["ADMIN", "DEO", "USER"],
      required: true,
    },

    districtId: Number,
    districtName: String,

    mandalId: Number,
    mandalName: String,

    villageId: Number,
    villageName: String,

    schoolName: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
