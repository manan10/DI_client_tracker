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
      default: ''
    },
    review: {
      type: String,
      trim: true,
      default: ''
    },
    quotes: [
      {
        text: { type: String, required: true, trim: true },
        page: { type: Number, min: 0, default: null },
        note: { type: String, trim: true, default: '' },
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