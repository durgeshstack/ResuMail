import fs from "fs";
import path from "path";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/apiError.js";
import { NextFunction, Request, Response } from "express";
import { JobProfile } from "./jobProfile.model.js";
import { EmailTemplate } from "../email/email.model.js";
import {
  extractTextFromResume,
  extractLinksFromPdf,
  extractLinksFromDocx,
} from "../../utils/extarctTextFromDoc.js";
import { generateEmailTemplate } from "../../utils/aiService.js";

export class JobProfileController {
  getAllJobProfile = asyncHandler(async (req: Request, res: Response) => {
    const jobProfiles = await JobProfile.find({
      userId: req.userId,
    }).sort({ createdAt: -1 });

    return new ApiResponse(
      res,
      200,
      jobProfiles,
      "Job profiles retrieved successfully."
    );
  });

  getJobProfile = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const jobProfile = await JobProfile.findOne({
      _id: id,
      userId: req.userId,
      isActive: true,
    });

    if (!jobProfile) {
      throw new ApiError(404, "Job profile not found.");
    }

    const emailTemplates = await EmailTemplate.find({
      userId: req.userId,
      profileId: id,
      isActive: true,
    });

    return new ApiResponse(
      res,
      200,
      { jobProfile, emailTemplates },
      "Job profile retrieved successfully."
    );
  });

  createJobProfile = asyncHandler(async (req: Request, res: Response) => {
    let { targetRoles, skills } = req.body;
    const file = req.file;

    if (!file) {
      throw new ApiError(400, "Resume file is required.");
    }
  
    if (typeof skills === "string") {
      try { skills = JSON.parse(skills); } catch { skills = [skills]; }
    }

    if (!targetRoles ) {
      throw new ApiError(400, "Role is required");
    }

    // 1. Extract Text
    const text = await extractTextFromResume(file.buffer, file.originalname);

    // 2. Extract Links
    let links: string[] = [];
    const extension = file.originalname.split(".").pop()?.toLowerCase();
    if (extension === "pdf") {
      links = await extractLinksFromPdf(file.buffer, text);
    } else if (extension === "docx") {
      links = await extractLinksFromDocx(file.buffer);
    }

    // 2.5 Save File Locally
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    const fileName = `${Date.now()}-${file.originalname}`;
    const filePath = path.join(uploadsDir, fileName);
    fs.writeFileSync(filePath, file.buffer);
    const resumeUrl = `/uploads/${fileName}`;

    // 3. Create Job Profile
    const newProfile = await JobProfile.create({
      userId: req.userId,
      resumeUrl,
      links,
      targetRoles,
      skills: skills || [],
      isActive: true,
    });

    // 4. Generate AI Email Templates
    const emailTemplates = [];

      try {
        const generated = await generateEmailTemplate({ text, link: links }, targetRoles);
        const template = await EmailTemplate.create({
          userId: req.userId,
          profileId: newProfile._id,
          associatedRole: targetRoles,
          subject: generated.subject,
          body: generated.body,
          isActive: true,
        });
        emailTemplates.push(template);
      } catch (err) {
        console.error(`Failed to generate template for role ${targetRoles}:`, err);
      }

    return new ApiResponse(
      res,
      201,
      { jobProfile: newProfile, emailTemplates },
      "Job profile and email templates created successfully."
    );
  });

  updateJobProfile = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    let { targetRoles, skills } = req.body;
    const file = req.file;

    const jobProfile = await JobProfile.findOne({ _id: id, userId: req.userId });
    if (!jobProfile) {
      throw new ApiError(404, "Job profile not found.");
    }

  
    if (typeof skills === "string") {
      try { skills = JSON.parse(skills); } catch { skills = [skills]; }
    }

    if (targetRoles) jobProfile.targetRoles = targetRoles;
    if (skills) jobProfile.skills = skills;

    let emailTemplates: any[] = [];
    
    // If a new resume is provided, re-extract and optionally re-generate templates
    if (file) {
      const text = await extractTextFromResume(file.buffer, file.originalname);
      let links: string[] = [];
      const extension = file.originalname.split(".").pop()?.toLowerCase();
      if (extension === "pdf") {
        links = await extractLinksFromPdf(file.buffer, text);
      } else if (extension === "docx") {
        links = await extractLinksFromDocx(file.buffer);
      }
      jobProfile.links = links;

      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      const fileName = `${Date.now()}-${file.originalname}`;
      const filePath = path.join(uploadsDir, fileName);
      fs.writeFileSync(filePath, file.buffer);
      jobProfile.resumeUrl = `/uploads/${fileName}`;

      
      const rolesToGenerate = targetRoles || jobProfile.targetRoles;
   
        try {
          const generated = await generateEmailTemplate({ text, link: links }, rolesToGenerate);
          // Update or create email template
          const existingTemplate = await EmailTemplate.findOne({ 
            userId: req.userId, 
            profileId: jobProfile._id,
            associatedRole: rolesToGenerate 
          });
          if (existingTemplate) {
            existingTemplate.subject = generated.subject;
            existingTemplate.body = generated.body;
            await existingTemplate.save();
            emailTemplates.push(existingTemplate);
          } else {
            const template = await EmailTemplate.create({
              userId: req.userId,
              profileId: jobProfile._id,
              associatedRole: rolesToGenerate,
              subject: generated.subject,
              body: generated.body,
              isActive: true,
            });
            emailTemplates.push(template);
          }
        } catch (err) {
          console.error(`Failed to generate template for role ${rolesToGenerate}:`, err);
        }
      
    }

    await jobProfile.save();

    return new ApiResponse(
      res,
      200,
      { jobProfile, emailTemplates: emailTemplates.length > 0 ? emailTemplates : undefined },
      "Job profile updated successfully."
    );
  });

  changeJobProfileStatus = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { isActive } = req.body;

    const jobProfile = await JobProfile.findOne({ _id: id, userId: req.userId });
    if (!jobProfile) {
      throw new ApiError(404, "Job profile not found.");
    }

    if (typeof isActive !== "boolean") {
      throw new ApiError(400, "isActive flag must be a boolean.");
    }

    jobProfile.isActive = isActive;
    await jobProfile.save();

    // Also update the status of all associated email templates
    await EmailTemplate.updateMany(
      { profileId: id, userId: req.userId },
      { $set: { isActive: isActive } }
    );

    return new ApiResponse(
      res,
      200,
      jobProfile,
      "Job profile status updated successfully."
    );
  });

  deleteJobProfile = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const jobProfile = await JobProfile.findOneAndDelete({ _id: id, userId: req.userId });
    if (!jobProfile) {
      throw new ApiError(404, "Job profile not found.");
    }

    // Also delete all associated email templates
    await EmailTemplate.deleteMany({ profileId: id, userId: req.userId });

    return new ApiResponse(
      res,
      200,
      null,
      "Job profile deleted successfully."
    );
  });
  getJobProfileDropdown = asyncHandler(async (req: Request, res: Response) => {
  const jobProfiles = await JobProfile.find({
    userId: req.userId,
    isActive: true,
  })
    .select("_id targetRoles")
    .sort({ createdAt: -1 });

  const dropdown = jobProfiles.map((profile) => ({
    value: profile._id.toString(),
    label: profile.targetRoles,
  }));

  return new ApiResponse(
    res,
    200,
    dropdown,
    "Job profile dropdown retrieved successfully."
  );
});
}