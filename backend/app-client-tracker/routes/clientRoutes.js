const express = require("express");
const router = express.Router();
const clientController = require("../controllers/clientController");
const { protect, requireAppAccess } = require("../../authentication/authmiddleware");

router.use(protect);
router.use(requireAppAccess("CLIENT_TRACKER"));

router.post("/", clientController.createClient);
router.get("/", clientController.getAllClients);
router.get("/dormant", clientController.getDormantClients);
router.get("/:id", clientController.getClientById);
router.patch("/:id/risk-profile", clientController.updateClientRiskProfile);

router.post("/:id/documents", clientController.addDocument);
router.delete("/:id/documents/:docId", clientController.deleteDocument);

module.exports = router;