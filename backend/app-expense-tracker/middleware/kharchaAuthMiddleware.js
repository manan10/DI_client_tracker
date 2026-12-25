const { createStandaloneAuthMiddleware } = require("../../authentication/standaloneAuthFactory");
const KharchaUser = require("../models/KharchaUser");

const { protectDual, protectOnly } = createStandaloneAuthMiddleware({
  UserModel: KharchaUser,
  scope: "kharcha",
  appAccessKey: "EXPENSE_TRACKER",
  appLabel: "Kharcha Paani",
});

module.exports = {
  protectKharcha: protectDual,
  protectKharchaOnly: protectOnly,
};
