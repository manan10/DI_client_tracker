require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../authentication/User");
const PlottwistUser = require("../app-tv-ranker/models/PlottwistUser");
const SousChefUser = require("../app-sous-chef/models/SousChefUser");
const Show = require("../app-tv-ranker/models/Show");
const ShowList = require("../app-tv-ranker/models/ShowList");
const ShowRating = require("../app-tv-ranker/models/ShowRating");
const Recipe = require("../app-sous-chef/models/Recipe");

const APPLY = process.argv.includes("--apply");

const portAppUsers = async ({
  appName,
  appKey,
  TargetUserModel,
  remapData,
}) => {
  const sourceUsers = await User.find({
    $or: [{ isAdmin: true }, { allowedApps: appKey }],
  }).lean();

  console.log(`\n[${appName}] Found ${sourceUsers.length} eligible internal users.`);

  for (const src of sourceUsers) {
    const email = String(src.email || "").toLowerCase().trim();
    const username = String(src.username || "").toLowerCase().trim();
    if (!email || !username) {
      console.log(`  - Skipping user ${src._id}: missing email or username.`);
      continue;
    }

    let targetUser = await TargetUserModel.findOne({
      $or: [{ email }, { username }],
    });

    if (!targetUser) {
      console.log(
        `  - ${APPLY ? "Creating" : "Would create"} ${appName} user for ${username} (${email})`
      );
      if (APPLY) {
        // Insert directly to preserve the existing bcrypt password hash without double-hashing
        const inserted = await TargetUserModel.collection.insertOne({
          name: src.name || username,
          username,
          email,
          password: src.password,
          preferences: {
            theme: "light",
            notifications: src.preferences?.notifications ?? true,
          },
          credentials: Array.isArray(src.credentials) ? src.credentials : [],
          currentChallenge: null,
          resetPasswordToken: null,
          resetPasswordExpires: null,
          createdAt: src.createdAt || new Date(),
          updatedAt: new Date(),
        });
        targetUser = await TargetUserModel.findById(inserted.insertedId);
      }
    } else {
      console.log(`  - Existing ${appName} user found for ${username} (${targetUser._id})`);
    }

    if (targetUser && src._id.toString() !== targetUser._id.toString()) {
      await remapData(src._id, targetUser._id);
    }
  }
};

const run = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not set in environment.");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to MongoDB (${APPLY ? "APPLY MODE" : "DRY-RUN MODE"}).`);

  await portAppUsers({
    appName: "PlotTwist",
    appKey: "SHOW_RATER",
    TargetUserModel: PlottwistUser,
    remapData: async (oldId, newId) => {
      const [shows, lists, ratings] = await Promise.all([
        Show.countDocuments({ createdBy: oldId }),
        ShowList.countDocuments({ user: oldId }),
        ShowRating.countDocuments({ user: oldId }),
      ]);
      console.log(
        `    -> ${APPLY ? "Remapping" : "Would remap"} ${shows} shows, ${lists} lists, ${ratings} ratings (${oldId} -> ${newId})`
      );
      if (APPLY) {
        await Promise.all([
          Show.updateMany({ createdBy: oldId }, { $set: { createdBy: newId } }),
          ShowList.updateMany({ user: oldId }, { $set: { user: newId } }),
          ShowRating.updateMany({ user: oldId }, { $set: { user: newId } }),
        ]);
      }
    },
  });

  await portAppUsers({
    appName: "Sous Chef",
    appKey: "SOUS_CHEF",
    TargetUserModel: SousChefUser,
    remapData: async (oldId, newId) => {
      const recipes = await Recipe.countDocuments({ createdBy: oldId });
      console.log(
        `    -> ${APPLY ? "Remapping" : "Would remap"} ${recipes} recipes (${oldId} -> ${newId})`
      );
      if (APPLY) {
        await Recipe.updateMany({ createdBy: oldId }, { $set: { createdBy: newId } });
      }
    },
  });

  await mongoose.disconnect();
  console.log("\nDone.");
};

run().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
