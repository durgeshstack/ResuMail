import { Router } from "express";
import { AuthController } from "./auth.controller.js";
import { protect } from "../../middleware/auth.middleware.js";

const router = Router();

const authController = new AuthController();
router.get("/me",protect, authController.getCurrentUser);
router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/refresh", authController.resetToken);
router.post("/forgot-password", authController.forgetPassword);
router.post("/reset-password",protect, authController.restPassword);
router.post("/reset-password-link", authController.resetPasswordViaLink);
router.post("/logout",protect, authController.logout);




export default router;