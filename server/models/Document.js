const mongoose = require("mongoose");

const DocumentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    filename: { type: String, required: true },
    originalname: { type: String, required: true },
    mimetype: String,
    size: Number,

    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    ownerRole: { type: String, required: true },

    districtName: { type: String, required: true, index: true },
    mandalName: { type: String, required: true, index: true },
    villageName: { type: String, required: true, index: true },
    schoolName: { type: String, required: true, index: true },
    principalName: { type: String, required: true, trim: true },

    status: { type: String, enum: ["PENDING", "APPROVED", "REJECTED"], default: "PENDING", index: true },

    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    approvedAt: Date,

    rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    rejectedAt: Date,
    rejectionReason: { type: String, default: null },

    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

/* Indexes */
DocumentSchema.index({ ownerId: 1 });
DocumentSchema.index({ districtName: 1, mandalName: 1 });
DocumentSchema.index({ mandalName: 1, villageName: 1 });
DocumentSchema.index({ status: 1 });

module.exports = mongoose.model("Document", DocumentSchema);
