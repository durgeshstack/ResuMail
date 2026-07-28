import { Router } from "express";

import { protect } from "../../middleware/auth.middleware.js";
import { JobProfileController } from "./jobProfile.controller.js";
import { createSingleUpload } from "../../middleware/multer.middleware.js";

const router = Router();

const jobController = new JobProfileController();
router.get("/",protect,jobController.getAllJobProfile);
router.get("/dropdown",protect,jobController.getJobProfileDropdown);
router.post("/",protect, createSingleUpload("resume"),jobController.createJobProfile);
router.put("/:id",protect, createSingleUpload("resume"),jobController.updateJobProfile);
router.get("/:id",protect,jobController.getJobProfile);
router.patch("/:id",protect,jobController.changeJobProfileStatus);
router.delete("/:id",protect,jobController.deleteJobProfile);





export default router;