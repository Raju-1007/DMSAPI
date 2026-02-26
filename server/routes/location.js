const express = require("express");
const District = require("../models/District");
const Mandal = require("../models/Mandal");
const School = require("../models/School");
const Village = require("../models/Village");
const auth = require("../middleware/auth");

const router = express.Router();

//router.use(auth);

router.get("/districts", async (req, res) => {
  try {
    const districts = await District.find().sort({ name: 1 });
    res.status(200).json({ success: true, data: districts });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch districts" });
  }
});

router.get("/mandals", async (req, res) => {
  try {
    let { districtId } = req.query;

    if (!districtId) {
      return res.status(400).json({ success: false, message: "districtId is required" });
    }

    districtId = Number(districtId);
    if (isNaN(districtId)) {
      return res.status(400).json({ success: false, message: "districtId must be a number" });
    }

    const mandals = await Mandal.find({ districtId }).sort({ name: 1 });
    res.status(200).json({ success: true, data: mandals });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch mandals" });
  }
});

router.get("/villages", async (req, res) => {
  try {
    let { mandalId } = req.query;

    if (!mandalId) {
      return res.status(400).json({
        success: false,
        message: "mandalId is required",
      });
    }

    mandalId = Number(mandalId);
    if (isNaN(mandalId)) {
      return res.status(400).json({
        success: false,
        message: "mandalId must be a number",
      });
    }

    const villages = await Village.find({ mandalId }).sort({ name: 1 });

    res.status(200).json({
      success: true,
      data: villages,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch villages",
    });
  }
});

router.get("/schools", async (req, res) => {
  try {
    let { mandalId } = req.query;

    if (!mandalId) {
      return res.status(400).json({ success: false, message: "mandalId is required" });
    }

    mandalId = Number(mandalId);
    if (isNaN(mandalId)) {
      return res.status(400).json({ success: false, message: "mandalId must be a number" });
    }

    const schools = await School.find({ mandalId }).sort({ name: 1 });
    res.status(200).json({ success: true, data: schools });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch schools" });
  }
});

module.exports = router;
