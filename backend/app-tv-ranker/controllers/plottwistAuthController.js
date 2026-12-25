const { createStandaloneAuthController } = require("../../authentication/standaloneAuthFactory");
const PlottwistUser = require("../models/PlottwistUser");
const Show = require("../models/Show");
const ShowList = require("../models/ShowList");
const ShowRating = require("../models/ShowRating");

module.exports = createStandaloneAuthController({
  UserModel: PlottwistUser,
  scope: "plottwist",
  allowedApps: ["SHOW_RATER"],
  appAccessKey: "SHOW_RATER",
  appName: "PlotTwist",
  emailFromEnvKey: "PLOTTWIST_EMAIL_FROM",
  defaultOrigin: "https://plottwist.vercel.app",
  remapUserData: async (oldId, newId) => {
    const [shows, lists, ratings] = await Promise.all([
      Show.updateMany({ createdBy: oldId }, { $set: { createdBy: newId } }),
      ShowList.updateMany({ user: oldId }, { $set: { user: newId } }),
      ShowRating.updateMany({ user: oldId }, { $set: { user: newId } }),
    ]);
    return {
      shows: shows.modifiedCount || 0,
      lists: lists.modifiedCount || 0,
      ratings: ratings.modifiedCount || 0,
    };
  },
});
