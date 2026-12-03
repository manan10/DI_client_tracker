const express = require("express");
const router = express.Router();
const blogController = require("../controllers/blogController");
const { protect } = require("../../authentication/authmiddleware");

// Public Reader Routes (No login required)
router.get("/public", blogController.getPublicBlogs);
router.get("/public/:slug", blogController.getPublicBlogBySlug);

// Advisor / Admin Management Routes
router.get("/", protect, blogController.getAllBlogsAdmin);
router.post("/", protect, blogController.createBlog);
router.post("/ai-draft", protect, blogController.generateBlogDraftWithAI);
router.put("/:id", protect, blogController.updateBlog);
router.delete("/:id", protect, blogController.deleteBlog);

module.exports = router;