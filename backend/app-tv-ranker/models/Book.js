const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
      index: true
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
      index: true
    },
    genre: {
      type: String,
      trim: true,
      default: 'Uncategorized',
      index: true
    },
    series: {
      type: String,
      trim: true,
      default: ''
    },
    seriesOrder: {
      type: Number,
      min: 0,
      default: null
    },
    difficulty: {
      type: Number,
      min: 1,
      max: 10,
      default: null
    },
    difficultyTier: {
      type: String,
      enum: ['Beginner', 'Medium', 'Advanced', ''],
      default: ''
    },
    goodreadsRating: {
      type: Number,
      min: 0,
      max: 5,
      default: null
    },
    popularityTier: {
      type: String,
      trim: true,
      default: ''
    },
    totalPages: {
      type: Number,
      min: 0,
      default: null
    },
    overview: {
      type: String,
      trim: true,
      default: ''
    },
    coverUrl: {
      type: String,
      trim: true,
      default: ''
    },
    externalIds: {
      isbn: { type: String, trim: true, default: null },
      goodreadsId: { type: String, trim: true, default: null },
      googleBooksId: { type: String, trim: true, default: null }
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate canonical books with same title & author
bookSchema.index({ title: 1, author: 1 }, { unique: true });

// Full-text search across title, author, series, and genre
bookSchema.index({ title: 'text', author: 'text', series: 'text', genre: 'text' });

module.exports = mongoose.model('Book', bookSchema);