const express = require("express");
const router = express.Router();
const blogController = require("../controllers/blogController");
const { protect, requireAppAccess } = require("../../authentication/authmiddleware");

// Public Reader Routes (No login required)
router.get("/public", blogController.getPublicBlogs);
router.get("/public/:slug", blogController.getPublicBlogBySlug);

// Advisor / Admin Management Routes
const advisorGuard = [protect, requireAppAccess("CLIENT_TRACKER")];
router.get("/", ...advisorGuard, blogController.getAllBlogsAdmin);
router.post("/", ...advisorGuard, blogController.createBlog);
router.post("/ai-draft", ...advisorGuard, blogController.generateBlogDraftWithAI);
router.put("/:id", ...advisorGuard, blogController.updateBlog);
router.delete("/:id", ...advisorGuard, blogController.deleteBlog);

module.exports = router;