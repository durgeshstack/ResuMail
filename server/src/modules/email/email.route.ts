import { Router } from "express";
import { protect } from "../../middleware/auth.middleware.js";
import { EmailController } from "./email.controller.js";


const router = Router();
const emailController = new EmailController();

router.get("/", protect, emailController.getAllEmailTemplates);
router.get("/dropdown", protect, emailController.getEmailDropdown);
router.put("/:id", protect, emailController.updateEmailTemplate);
router.post("/send", protect, emailController.sendEmails);
router.post("/:id/generate", protect, emailController.generateAIContent);

export default router;
