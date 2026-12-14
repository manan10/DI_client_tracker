const mongoose = require('mongoose');

const readingLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    bookEntry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BookEntry',
      required: true,
      index: true
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true
    },
    // Normalized local calendar date "YYYY-MM-DD" (avoids UTC midnight rollover bugs)
    dateKey: {
      type: String,
      required: [true, 'Date key (YYYY-MM-DD) is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'dateKey must be in YYYY-MM-DD format'],
      index: true
    },
    // Primary unit chosen during check-in
    unit: {
      type: String,
      enum: ['PAGES', 'MINUTES', 'CHAPTERS'],
      default: 'PAGES'
    },
    // How the user entered the number: 'DELTA' (+20 pages) or 'ABSOLUTE' (stopped at page 145)
    entryMode: {
      type: String,
      enum: ['DELTA', 'ABSOLUTE'],
      default: 'DELTA'
    },
    pagesRead: {
      type: Number,
      min: 0,
      default: 0
    },
    minutesRead: {
      type: Number,
      min: 0,
      default: 0
    },
    chaptersRead: {
      type: Number,
      min: 0,
      default: 0
    },
    startProgress: {
      type: Number,
      min: 0,
      default: null
    },
    endProgress: {
      type: Number,
      min: 0,
      default: null
    },
    note: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Fast monthly & streak queries per user
readingLogSchema.index({ user: 1, dateKey: -1 });
readingLogSchema.index({ user: 1, bookEntry: 1, dateKey: -1 });

module.exports = mongoose.model('ReadingLog', readingLogSchema);