const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs/promises");

const Document = require("../models/Document");
const upload = require("../middleware/upload");
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");

const UPLOAD_DIR = path.join(__dirname, "../uploads");

/* ================= UPLOAD / REUPLOAD (USER only) ================= */
router.post(
  "/",
  auth,
  authorize(["UPLOAD"]),
  upload.single("file"),
  async (req, res) => {
    try {
      const {
        docId,
        title,
        districtName,
        mandalName,
        villageName,
        schoolName,
        principalName,
      } = req.body;

      if (!req.file)
        return res.status(400).json({ success: false, message: "File required" });

      /* ================= REUPLOAD ================= */
      if (docId) {
        const doc = await Document.findById(docId);

        if (!doc)
          return res
            .status(404)
            .json({ success: false, message: "Document not found" });

        // only owner can reupload
        if (String(doc.ownerId) !== req.user.id)
          return res
            .status(403)
            .json({ success: false, message: "Access denied" });

        // only rejected docs can be reuploaded
        if (doc.status !== "REJECTED")
          return res.status(400).json({
            success: false,
            message: "Only rejected documents can be reuploaded",
          });

        // 🔁 update fields
        doc.title = title;
        doc.filename = req.file.filename;
        doc.originalname = req.file.originalname;
        doc.mimetype = req.file.mimetype;
        doc.size = req.file.size;

        doc.districtName = districtName;
        doc.mandalName = mandalName;
        doc.villageName = villageName;
        doc.schoolName = schoolName;
        doc.principalName = principalName;

        // 🔄 reset workflow
        doc.status = "PENDING";
        doc.rejectedBy = null;
        doc.rejectedAt = null;
        doc.rejectionReason = null;
        doc.approvedBy = null;
        doc.approvedAt = null;

        await doc.save();

        return res.json({
          success: true,
          message: "Document reuploaded successfully",
          data: doc,
        });
      }

      /* ================= NEW UPLOAD ================= */
      const doc = await Document.create({
        title,
        filename: req.file.filename,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        ownerId: req.user.id,
        ownerRole: req.user.role,
        districtName,
        mandalName,
        villageName,
        schoolName,
        principalName,
        status: "PENDING",
      });

      res.status(201).json({ success: true, data: doc });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
);

/* ================= LIST HELPERS ================= */
const buildFilter = (req, status) => {
  const { role, id, districtName } = req.user;
  const actions = require("../config/roleActions")[role] || [];

  let filter = { status };

  if (actions.includes("VIEW_OWN")) filter.ownerId = id;
  if (actions.includes("VIEW_DISTRICT")) filter.districtName = districtName;

  return filter;
};

/* ================= LIST BY STATUS ================= */
router.get("/pending", auth, async (req, res) => {
  const docs = await Document.find(buildFilter(req, "PENDING")).sort({ uploadedAt: -1 });
  res.json({ success: true, data: docs });
});

router.get("/approved", auth, async (req, res) => {
  const docs = await Document.find(buildFilter(req, "APPROVED")).sort({ approvedAt: -1 });
  res.json({ success: true, data: docs });
});

router.get("/rejected", auth, async (req, res) => {
  const docs = await Document.find(buildFilter(req, "REJECTED")).sort({ rejectedAt: -1 });
  res.json({ success: true, data: docs });
});

/* ================= APPROVE (ADMIN / DEO ONLY) ================= */
router.patch(
  "/:id/approve",
  auth,
  authorize(["APPROVE"]), // USER CANNOT PASS THIS
  async (req, res) => {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: "Not found" });
    if (doc.status !== "PENDING")
      return res.status(400).json({ success: false, message: "Invalid state" });

    if (req.user.role === "DEO" && doc.districtName !== req.user.districtName)
      return res.status(403).json({ message: "Access denied" });

    doc.status = "APPROVED";
    doc.approvedBy = req.user.id;
    doc.approvedAt = new Date();
    await doc.save();

    res.json({ success: true });
  }
);

/* ================= REJECT (ADMIN / DEO ONLY) ================= */
router.patch(
  "/:id/reject",
  auth,
  authorize(["REJECT"]), // USER CANNOT PASS THIS
  async (req, res) => {
    const { reason } = req.body;
    const doc = await Document.findById(req.params.id);

    if (!doc) return res.status(404).json({ success: false, message: "Not found" });
    if (doc.status !== "PENDING")
      return res.status(400).json({ success: false, message: "Invalid state" });

    if (req.user.role === "DEO" && doc.districtName !== req.user.districtName)
      return res.status(403).json({ message: "Access denied" });

    doc.status = "REJECTED";
    doc.rejectionReason = reason || "No reason";
    doc.rejectedBy = req.user.id;
    doc.rejectedAt = new Date();
    await doc.save();

    res.json({ success: true });
  }
);

/* ================= DASHBOARD STATS ================= */
router.get("/stats", auth, async (req, res) => {
  try {
    const pendingFilter = buildFilter(req, "PENDING");
    const approvedFilter = buildFilter(req, "APPROVED");
    const rejectedFilter = buildFilter(req, "REJECTED");

    const [pending, approved, rejected] = await Promise.all([
      Document.countDocuments(pendingFilter),
      Document.countDocuments(approvedFilter),
      Document.countDocuments(rejectedFilter),
    ]);

    res.json({
      success: true,
      data: {
        total: pending + approved + rejected,
        pending,
        approved,
        rejected,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.get(
  "/:id",
  auth,
  async (req, res) => {
    try {
      const doc = await Document.findById(req.params.id);

      if (!doc) {
        return res.status(404).json({
          success: false,
          message: "Document not found",
        });
      }
      console.log('test', req.user, doc)
      // 🔐 USER can access only their own documents
      if (req.user.role === "USER" && String(doc.ownerId) !== req.user.id) {
        return res.status(403).json({ message: "Access denied" });
      }

      // 🔐 DEO can access only their district documents
      if (
        req.user.role === "DEO" &&
        doc.districtName !== req.user.districtName
      ) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json({
        success: true,
        data: doc,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        message: "Failed to fetch document",
      });
    }
  }
);

module.exports = router;
