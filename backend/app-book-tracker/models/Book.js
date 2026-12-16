const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
      maxlength: [300, 'Book title cannot exceed 300 characters'],
      index: true
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
      maxlength: [200, 'Author cannot exceed 200 characters'],
      index: true
    },
    genre: {
      type: String,
      trim: true,
      maxlength: [100, 'Genre cannot exceed 100 characters'],
      default: 'Uncategorized',
      index: true
    },
    series: {
      type: String,
      trim: true,
      maxlength: [200, 'Series cannot exceed 200 characters'],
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
      maxlength: [100, 'Popularity tier cannot exceed 100 characters'],
      default: ''
    },
    totalPages: {
      type: Number,
      min: 0,
      max: 50000,
      default: null
    },
    overview: {
      type: String,
      trim: true,
      maxlength: [4000, 'Overview cannot exceed 4000 characters'],
      default: ''
    },
    coverUrl: {
      type: String,
      trim: true,
      maxlength: [1000, 'Cover URL cannot exceed 1000 characters'],
      validate: {
        validator: (v) => {
          if (!v) return true;
          try {
            const parsed = new URL(v);
            return parsed.protocol === 'http:' || parsed.protocol === 'https:';
          } catch {
            return false;
          }
        },
        message: 'Cover URL must be a valid http or https URL'
      },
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