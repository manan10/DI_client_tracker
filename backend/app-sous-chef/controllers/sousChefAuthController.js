const { createStandaloneAuthController } = require("../../authentication/standaloneAuthFactory");
const SousChefUser = require("../models/SousChefUser");
const Recipe = require("../models/Recipe");

module.exports = createStandaloneAuthController({
  UserModel: SousChefUser,
  scope: "sous-chef",
  allowedApps: ["SOUS_CHEF"],
  appAccessKey: "SOUS_CHEF",
  appName: "Sous Chef",
  emailFromEnvKey: "SOUS_CHEF_EMAIL_FROM",
  defaultOrigin: "https://souschef.vercel.app",
  remapUserData: async (oldId, newId) => {
    const recipes = await Recipe.updateMany(
      { createdBy: oldId },
      { $set: { createdBy: newId } }
    );
    return {
      recipes: recipes.modifiedCount || 0,
    };
  },
});
