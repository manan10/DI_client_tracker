const mongoose = require("mongoose");

const LocalizedBlogContentSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, default: "" },
    subtitle: { type: String, trim: true, default: "" },
    readTime: { type: String, trim: true, default: "4 min read" },
    keyTakeaways: { type: [String], default: [] },
    body: { type: String, default: "" },
    comparisonCallout: {
      heading: { type: String, trim: true, default: "" },
      leftLabel: { type: String, trim: true, default: "" },
      leftValue: { type: String, trim: true, default: "" },
      rightLabel: { type: String, trim: true, default: "" },
      rightValue: { type: String, trim: true, default: "" },
      highlightNote: { type: String, trim: true, default: "" }
    },
    whatsappShareText: { type: String, default: "" }
  },
  { _id: false }
);

const BlogPostSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    category: {
      type: String,
      required: true,
      trim: true,
      default: "Wealth Strategy",
      index: true
    },
    tags: {
      type: [String],
      default: []
    },
    themeAccent: {
      type: String,
      enum: ["emerald", "sky", "amber", "indigo"],
      default: "emerald"
    },
    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED"],
      default: "DRAFT",
      index: true
    },
    featured: {
      type: Boolean,
      default: false
    },
    views: {
      type: Number,
      default: 0
    },
    // Multilingual Content (EN, HI, GU)
    content: {
      en: { type: LocalizedBlogContentSchema, default: () => ({}) },
      hi: { type: LocalizedBlogContentSchema, default: () => ({}) },
      gu: { type: LocalizedBlogContentSchema, default: () => ({}) }
    },
    // Distributor Attribution
    firmName: {
      type: String,
      default: "Dalal Investment"
    },
    authorName: {
      type: String,
      default: "Uday Ashokbhai Dalal"
    },
    arnCode: {
      type: String,
      default: "ARN-6217"
    },
    contactPhone: {
      type: String,
      default: "+91 98980 65499"
    },
    publishedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

BlogPostSchema.index({
  "content.en.title": "text",
  "content.hi.title": "text",
  "content.gu.title": "text",
  category: "text",
  tags: "text"
});

module.exports = mongoose.model("BlogPost", BlogPostSchema);