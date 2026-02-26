const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/me", auth, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

router.post("/register", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,

      districtId,
      districtName,

      mandalId,
      mandalName,

      villageId,
      villageName,

      schoolName,
    } = req.body;

    // 🔹 Basic required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    // 🔹 Validate role
    const validRoles = ["ADMIN", "DEO", "USER"];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    // 🔹 Role-based validation
    if (role === "DEO") {
      if (!districtId || !districtName) {
        return res
          .status(400)
          .json({ message: "District is required for DEO" });
      }
    }

    if (role === "USER") {
      if (
        !districtId ||
        !districtName ||
        !mandalId ||
        !mandalName ||
        !villageId ||
        !villageName ||
        !schoolName
      ) {
        return res
          .status(400)
          .json({ message: "All location fields are required for USER" });
      }
    }

    // 🔹 Check email uniqueness
    if (await User.findOne({ email })) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // 🔹 Hash password
    const hash = await bcrypt.hash(password, 10);

    // 🔹 Create user
    await User.create({
      name,
      email,
      password: hash,
      role,

      districtId,
      districtName,

      mandalId,
      mandalName,

      villageId,
      villageName,

      schoolName,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
    });
  } catch (error) {
    console.error("REGISTER ERROR 👉", error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  if (!(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ message: "Invalid credentials" });

  const token = jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.cookie("token", token, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: 1000 * 60 * 60 * 24,
  });

  res.json({ success: true, user, message: "Login successful" });
});

router.post("/logout", (req, res) => {
  res
    .cookie("token", "", {
      httpOnly: true,
      expires: new Date(0),
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    })
    .json({ success: true, message: "User successfully logged out!" });
});


module.exports = router;
