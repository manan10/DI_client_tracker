const { createStandaloneAuthController } = require("../../authentication/standaloneAuthFactory");
const SousChefUser = require("../models/SousChefUser");

module.exports = createStandaloneAuthController({
  UserModel: SousChefUser,
  scope: "sous-chef",
  allowedApps: ["SOUS_CHEF"],
  appName: "Sous Chef",
  emailFromEnvKey: "SOUS_CHEF_EMAIL_FROM",
  defaultOrigin: "https://souschef.vercel.app",
});
