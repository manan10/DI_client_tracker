require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../authentication/User");
const BookmarkdUser = require("../app-book-tracker/models/BookmarkdUser");
const Book = require("../app-book-tracker/models/Book");
const BookEntry = require("../app-book-tracker/models/BookEntry");
const ReadingLog = require("../app-book-tracker/models/ReadingLog");

/**
 * Copies internal Users (with BOOK_TRACKER access, admin status, or existing
 * Bookmark'd data) into BookmarkdUser and re-points their BookEntry, ReadingLog,
 * and Book.createdBy references to the new BookmarkdUser._id.
 *
 * Safe & idempotent: preserves existing bcrypt password hashes and skips
 * duplicates if run more than once.
 */
async function migrateBookmarkdUsers() {
  const [entryUserIds, logUserIds] = await Promise.all([
    BookEntry.distinct("user"),
    ReadingLog.distinct("user"),
  ]);

  const dataUserIds = [...new Set([...entryUserIds, ...logUserIds].map(String))];

  const legacyUsers = await User.find({
    $or: [
      { allowedApps: "BOOK_TRACKER" },
      { isAdmin: true },
      ...(dataUserIds.length > 0 ? [{ _id: { $in: dataUserIds } }] : []),
    ],
  }).lean();

  const summary = {
    usersChecked: legacyUsers.length,
    usersCreated: 0,
    usersReused: 0,
    entriesMoved: 0,
    logsMoved: 0,
    booksMoved: 0,
  };

  for (const legacy of legacyUsers) {
    const normalizedUsername = String(legacy.username || "")
      .toLowerCase()
      .trim();
    const normalizedEmail = String(legacy.email || "")
      .toLowerCase()
      .trim();

    if (!normalizedUsername || !normalizedEmail || !legacy.password) {
      continue;
    }

    let targetUser = await BookmarkdUser.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    }).lean();

    if (!targetUser) {
      // Insert directly via collection to preserve the already-hashed bcrypt password
      // without triggering the pre('save') double-hash hook.
      const now = new Date();
      const newDoc = {
        _id: new mongoose.Types.ObjectId(),
        name: legacy.name || normalizedUsername,
        username: normalizedUsername,
        email: normalizedEmail,
        password: legacy.password,
        preferences: {
          theme: legacy.preferences?.theme === "dark" ? "dark" : "light",
          notifications: legacy.preferences?.notifications ?? true,
        },
        credentials: [],
        currentChallenge: null,
        createdAt: legacy.createdAt || now,
        updatedAt: now,
      };

      await BookmarkdUser.collection.insertOne(newDoc);
      targetUser = newDoc;
      summary.usersCreated += 1;
    } else {
      summary.usersReused += 1;
    }

    const oldId = legacy._id;
    const newId = targetUser._id;

    // Move BookEntry documents (skip if targetUser already has an entry for the same book)
    const legacyEntries = await BookEntry.find({ user: oldId }).lean();
    for (const entry of legacyEntries) {
      const conflict = await BookEntry.exists({
        user: newId,
        book: entry.book,
      });
      if (!conflict) {
        await BookEntry.updateOne({ _id: entry._id }, { $set: { user: newId } });
        summary.entriesMoved += 1;
      }
    }

    // Move ReadingLog documents
    const logRes = await ReadingLog.updateMany(
      { user: oldId },
      { $set: { user: newId } }
    );
    summary.logsMoved += logRes.modifiedCount || 0;

    // Move canonical Book.createdBy references
    const bookRes = await Book.updateMany(
      { createdBy: oldId },
      { $set: { createdBy: newId } }
    );
    summary.booksMoved += bookRes.modifiedCount || 0;
  }

  return summary;
}

if (require.main === module) {
  (async () => {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log("Connected to MongoDB. Running Bookmark'd user migration...");
      const result = await migrateBookmarkdUsers();
      console.log("Migration complete:", result);
      process.exit(0);
    } catch (err) {
      console.error("Migration failed:", err);
      process.exit(1);
    }
  })();
}

module.exports = { migrateBookmarkdUsers };
