const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const Admin = require("../models/Admin");
const { protect } = require("../middleware/auth");

// @route   GET /api/profile/me
// @desc    Get current admin profile
// @access  Private
router.get("/me", protect, async (req, res) => {
  console.log("📥 /api/profile/me route HIT");
  try {
    console.log("🧑 Authenticated admin from middleware:", req.admin);
    console.log("🔍 Looking for admin with ID:", req.admin?._idid);
    const admin = await Admin.findById(req.admin._id);
    console.log("📦 Admin found in DB:", admin);
    if (!admin) {
      return res
        .status(404)
        .json({ success: false, message: "Admin not found" });
    }
    console.log("✅ Sending profile response");
    res.json({
      success: true,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        phone: admin.phone || "",
        dob: admin.dob || "",
        address: admin.address || "",
        district: admin.district || "",
        state: admin.state || "",
        pinCode: admin.pinCode || "",
        country: admin.country || "",
        company: admin.company || "",
        createdAt: admin.createdAt,
        lastLogin: admin.lastLogin,
      },
    });
  } catch (error) {
    console.error("❌ Get profile error:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error: " + error.message });
  }
});

// @route   PUT /api/profile/update
// @desc    Update admin profile (all fields except email/password)
// @access  Private
router.put(
  "/update",
  protect,
  [body("name").not().isEmpty().withMessage("Name is required")],
  async (req, res) => {
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📥 /api/profile/update ROUTE HIT");
    console.log("🕒 Time:", new Date().toISOString());
    console.log("🌐 Request Method:", req.method);
    console.log("📍 Request URL:", req.originalUrl);
    console.log("🧑 Authenticated admin object:", req.admin);
    console.log("📦 Incoming request body:", req.body);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    const errors = validationResult(req);

    console.log("🔎 Validation errors:", errors.array());

    if (!errors.isEmpty()) {
      console.log("❌ Validation failed");
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      console.log("🔍 Looking for admin with ID:", req.admin?._id);

      const admin = await Admin.findById(req.admin._id);

      console.log("📦 Admin found in DB:", admin);

      if (!admin) {
        console.log("❌ Admin not found in database");
        return res
          .status(404)
          .json({ success: false, message: "Admin not found" });
      }

      console.log("✏️ Updating profile fields...");

      console.log("➡️ Old Name:", admin.name);
      console.log("➡️ New Name:", req.body.name);

      console.log("➡️ Old Phone:", admin.phone);
      console.log("➡️ New Phone:", req.body.phone);

      console.log("➡️ Old DOB:", admin.dob);
      console.log("➡️ New DOB:", req.body.dob);

      console.log("➡️ Old Address:", admin.address);
      console.log("➡️ New Address:", req.body.address);

      console.log("➡️ Old District:", admin.district);
      console.log("➡️ New District:", req.body.district);

      console.log("➡️ Old State:", admin.state);
      console.log("➡️ New State:", req.body.state);

      console.log("➡️ Old PinCode:", admin.pinCode);
      console.log("➡️ New PinCode:", req.body.pinCode);

      console.log("➡️ Old Country:", admin.country);
      console.log("➡️ New Country:", req.body.country);

      // Update all editable profile fields
      admin.name = req.body.name ?? admin.name;
      admin.phone = req.body.phone ?? admin.phone;
      admin.dob = req.body.dob ?? admin.dob;
      admin.address = req.body.address ?? admin.address;
      admin.district = req.body.district ?? admin.district;
      admin.state = req.body.state ?? admin.state;
      admin.pinCode = req.body.pinCode ?? admin.pinCode;
      admin.country = req.body.country ?? admin.country;

      console.log("💾 Saving updated profile to database...");

      await admin.save();

      console.log("✅ Profile saved successfully");
      console.log("📧 Admin Email:", admin.email);
      console.log("🆔 Admin ID:", admin._id);

      console.log("📤 Sending response back to client...");

      res.json({
        success: true,
        message: "Profile updated successfully",
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          phone: admin.phone,
          dob: admin.dob,
          address: admin.address,
          district: admin.district,
          state: admin.state,
          pinCode: admin.pinCode,
          country: admin.country,
        },
      });

      console.log("━━━━━━━━ PROFILE UPDATE COMPLETED ━━━━━━━━");
    } catch (error) {
      console.error("❌ Profile update error occurred");
      console.error("Error message:", error.message);
      console.error("Full error:", error);

      res
        .status(500)
        .json({ success: false, message: "Server error: " + error.message });
    }
  },
);

// @route   POST /api/profile/change-password
// @desc    Change admin password
// @access  Private
router.post(
  "/change-password",
  protect,
  [
    body("currentPassword")
      .not()
      .isEmpty()
      .withMessage("Current password is required"),
    body("newPassword")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters"),
    body("confirmPassword").custom((value, { req }) => {
      if (value !== req.body.newPassword)
        throw new Error("Passwords do not match");
      return true;
    }),
  ],
  async (req, res) => {
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📥 /api/profile/change-password ROUTE HIT");
    console.log("🕒 Time:", new Date().toISOString());
    console.log("🌐 Request Method:", req.method);
    console.log("📍 Request URL:", req.originalUrl);
    console.log("🧑 Authenticated admin:", req.admin);
    console.log("📦 Incoming password request body:", req.body);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    const errors = validationResult(req);

    console.log("🔎 Validation errors:", errors.array());

    if (!errors.isEmpty()) {
      console.log("❌ Password validation failed");
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;

    console.log("🔐 Current password received");
    console.log("🔐 New password received");

    try {
      console.log("🔍 Searching admin for password change:", req.admin?._id);

      const admin = await Admin.findById(req.admin._id).select("+password");

      console.log("📦 Admin fetched from DB:", admin?.email);

      if (!admin) {
        console.log("❌ Admin not found");
        return res
          .status(404)
          .json({ success: false, message: "Admin not found" });
      }

      console.log("🔐 Checking if current password matches...");

      const isMatch = await admin.matchPassword(currentPassword);

      console.log("🔐 Password match result:", isMatch);

      if (!isMatch) {
        console.log("❌ Incorrect current password");
        return res
          .status(401)
          .json({ success: false, message: "Current password is incorrect" });
      }

      console.log("🔄 Updating password...");

      admin.password = newPassword;

      console.log("💾 Saving new password to database...");

      await admin.save();

      console.log("✅ Password changed successfully for:", admin.email);

      console.log("📤 Sending success response...");

      res.json({ success: true, message: "Password changed successfully" });

      console.log("━━━━━━━━ PASSWORD CHANGE COMPLETED ━━━━━━━━");
    } catch (error) {
      console.error("❌ Password change error occurred");
      console.error("Error message:", error.message);
      console.error("Full error:", error);

      res
        .status(500)
        .json({ success: false, message: "Server error: " + error.message });
    }
  },
);

module.exports = router;
