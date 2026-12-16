const express = require("express");
const router = express.Router();
const formsVaultController = require("../controllers/formsVaultController");
const { protect, requireAppAccess } = require("../../authentication/authmiddleware");

router.use(protect);
router.use(requireAppAccess("CLIENT_TRACKER"));

// Folder routes
router
  .route("/folders")
  .get(formsVaultController.getFolders)
  .post(formsVaultController.createFolder);

router
  .route("/folders/:id")
  .delete(formsVaultController.deleteFolder);

// Document / Form routes
router
  .route("/forms")
  .get(formsVaultController.getForms)
  .post(formsVaultController.createForm);

router
  .route("/forms/:id")
  .put(formsVaultController.updateForm)
  .delete(formsVaultController.deleteForm);

module.exports = router;