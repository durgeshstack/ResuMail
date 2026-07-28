import { Router } from "express";
import { protect } from "../../middleware/auth.middleware.js";
import { EmailCredentialController } from "./emailCredential.controller.js";

const router = Router();
const emailCredentialController = new EmailCredentialController();

router.post("/", protect, emailCredentialController.addCredential);
router.get("/", protect, emailCredentialController.getCredentials);

router.put("/:id", protect, emailCredentialController.updateCredential);
router.delete("/:id", protect, emailCredentialController.deleteCredential);

export default router;
