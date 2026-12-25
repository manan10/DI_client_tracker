const { createStandaloneAuthMiddleware } = require("../../authentication/standaloneAuthFactory");
const PlottwistUser = require("../models/PlottwistUser");

const { protectDual, protectOnly } = createStandaloneAuthMiddleware({
  UserModel: PlottwistUser,
  scope: "plottwist",
  appAccessKey: "SHOW_RATER",
  appLabel: "PlotTwist",
});

module.exports = {
  protectPlottwist: protectDual,
  protectPlottwistOnly: protectOnly,
};
