const { createStandaloneAuthMiddleware } = require("../../authentication/standaloneAuthFactory");
const SousChefUser = require("../models/SousChefUser");

const { protectDual, protectOnly } = createStandaloneAuthMiddleware({
  UserModel: SousChefUser,
  scope: "sous-chef",
  appAccessKey: "SOUS_CHEF",
  appLabel: "Sous Chef",
});

module.exports = {
  protectSousChef: protectDual,
  protectSousChefOnly: protectOnly,
};
