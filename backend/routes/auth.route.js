const express = require("express");
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');

const authController = require("../controllers/auth.controller");

router.post("/sign-up", authController.signUp);

router.post("/login", authController.login)

router.post("/logout", verifyToken, authController.logout)

module.exports = router;
