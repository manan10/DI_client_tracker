const mongoose = require('mongoose');

const ratingHistorySchema = new mongoose.Schema(
  {
    score: {
      type: Number,
      required: true,
      min: [0, 'Rating cannot be less than 0'],
      max: [10, 'Rating cannot be greater than 10']
    },
    changedAt: {
      type: Date,
      default: Date.now
    },
    reason: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { _id: true }
);

const bookEntrySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ['WISHLIST', 'TO_READ', 'READING', 'READ', 'ON_HOLD', 'DROPPED'],
      default: 'TO_READ',
      index: true
    },
    // Stored on 0-10 scale to match ShowRating; Excel 1-5 ratings are automatically scaled x2 on import
    rating: {
      type: Number,
      min: [0, 'Rating cannot be less than 0'],
      max: [10, 'Rating cannot be greater than 10'],
      default: null
    },
    ratingHistory: [ratingHistorySchema],
    currentPage: {
      type: Number,
      min: 0,
      default: 0
    },
    currentChapter: {
      type: Number,
      min: 0,
      default: 0
    },
    rereadCount: {
      type: Number,
      min: 0,
      default: 0
    },
    isFavorite: {
      type: Boolean,
      default: false,
      index: true
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [10000, 'Notes cannot exceed 10000 characters'],
      default: ''
    },
    review: {
      type: String,
      trim: true,
      maxlength: [20000, 'Review cannot exceed 20000 characters'],
      default: ''
    },
    quotes: [
      {
        text: { type: String, required: true, trim: true, maxlength: [2000, 'Quote cannot exceed 2000 characters'] },
        page: { type: Number, min: 0, max: 50000, default: null },
        note: { type: String, trim: true, maxlength: [1000, 'Quote note cannot exceed 1000 characters'], default: '' },
        createdAt: { type: Date, default: Date.now }
      }
    ],
    startedDate: {
      type: Date,
      default: null
    },
    finishedDate: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Guarantee a single shelf entry per user per book
bookEntrySchema.index({ user: 1, book: 1 }, { unique: true });

// Compound indexes for fast user shelf, status, and favorite queries
bookEntrySchema.index({ user: 1, updatedAt: -1 });
bookEntrySchema.index({ user: 1, status: 1, updatedAt: -1 });
bookEntrySchema.index({ user: 1, isFavorite: 1, updatedAt: -1 });

// Automatically log rating changes into history
bookEntrySchema.pre('save', function () {
  if (this.isModified('rating') && this.rating !== null && !this.isNew) {
    this.ratingHistory.push({
      score: this.rating,
      changedAt: new Date(),
      reason: this._ratingChangeReason || 'Rating updated'
    });
  }
});

module.exports = mongoose.model('BookEntry', bookEntrySchema);