const express = require("express");
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');

const categoryController = require("../controllers/category.controller");

router.post("/category", verifyToken, categoryController.createCategory)

router.get("/category", verifyToken, categoryController.getCategories)

router.put("/category/:id", verifyToken, categoryController.updateCategory)

router.delete("/category/:id", verifyToken, categoryController.deleteCategory)

module.exports = router;