const { createStandaloneAuthController } = require("../../authentication/standaloneAuthFactory");
const PlottwistUser = require("../models/PlottwistUser");

module.exports = createStandaloneAuthController({
  UserModel: PlottwistUser,
  scope: "plottwist",
  allowedApps: ["SHOW_RATER"],
  appName: "PlotTwist",
  emailFromEnvKey: "PLOTTWIST_EMAIL_FROM",
  defaultOrigin: "https://plottwist.vercel.app",
});
