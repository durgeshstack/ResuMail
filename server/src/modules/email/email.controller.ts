import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/apiError.js";
import { EmailTemplate } from "./email.model.js";
import { JobProfile } from "../jobProfile/jobProfile.model.js";
import { generateEmailTemplate } from "../../utils/aiService.js";
import { extractTextFromResume, extractLinksFromPdf, extractLinksFromDocx } from "../../utils/extarctTextFromDoc.js";
import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";
import { EmailCredential } from "../emailCredential/emailCredential.model.js";

export class EmailController {
  
  // Get all active email templates for the logged-in user
  getAllEmailTemplates = asyncHandler(async (req: Request, res: Response) => {
    // We populate profileId to get access to resumeUrl
    const templates = await EmailTemplate.find({
      userId: req.userId,
      isActive: true,
    })
      .populate("profileId", "resumeUrl targetRoles skills")
      .sort({ createdAt: -1 });

    return new ApiResponse(
      res,
      200,
      templates,
      "Email templates retrieved successfully."
    );
  });

  // Update a specific email template (subject and body)
  updateEmailTemplate = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { subject, body } = req.body;

    if (!subject || !body) {
      throw new ApiError(400, "Subject and body are required.");
    }

    const template = await EmailTemplate.findOne({
      _id: id,
      userId: req.userId,
    });

    if (!template) {
      throw new ApiError(404, "Email template not found.");
    }

    template.subject = subject;
    template.body = body;

    await template.save();

    return new ApiResponse(
      res,
      200,
      template,
      "Email template updated successfully."
    );
  });

  // Re-generate email content using AI based on the resume
  generateAIContent = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const template = await EmailTemplate.findOne({
      _id: id,
      userId: req.userId,
    });

    if (!template) {
      throw new ApiError(404, "Email template not found.");
    }

    const profile = await JobProfile.findById(template.profileId);
    if (!profile) {
      throw new ApiError(404, "Associated job profile not found.");
    }

    if (!profile.resumeUrl) {
      throw new ApiError(400, "No resume associated with this profile.");
    }

    // Read the resume file from local storage
    const filePath = path.join(process.cwd(), "public", profile.resumeUrl);
    if (!fs.existsSync(filePath)) {
      throw new ApiError(404, "Resume file not found on disk.");
    }

    const fileBuffer = fs.readFileSync(filePath);
    const fileName = path.basename(filePath);
    const extension = fileName.split(".").pop()?.toLowerCase();

    // Extract text and links
    const text = await extractTextFromResume(fileBuffer, fileName);
    let links: string[] = [];
    
    if (extension === "pdf") {
      links = await extractLinksFromPdf(fileBuffer, text);
    } else if (extension === "docx") {
      links = await extractLinksFromDocx(fileBuffer);
    }

    // Generate new email template via AI
    const generated = await generateEmailTemplate({ text, link: links }, template.associatedRole);

    return new ApiResponse(
      res,
      200,
      {
        subject: generated.subject,
        body: generated.body,
      },
      "Email content regenerated successfully."
    );
  });

  // Send Emails immediately
  sendEmails = asyncHandler(async (req: Request, res: Response) => {
    const { profileId, templateId, receivers } = req.body;
    if (!profileId || !templateId || !receivers) {
      throw new ApiError(400, "profileId, templateId, and receivers are required.");
    }
    const template = await EmailTemplate.findOne({ _id: templateId, userId: req.userId });
    if (!template) {
      throw new ApiError(404, "Email template not found.");
    }
    const profile = await JobProfile.findById(profileId);
    if (!profile) {
      throw new ApiError(404, "Job profile not found.");
    }
    const credential = await EmailCredential.findOne({ userId: req.userId });
    if (!credential) {
      throw new ApiError(404, "Email credentials not configured.");
    }
    const transporter = nodemailer.createTransport({
      host: credential.host,
      port: credential.port,
      secure: credential.secure,
      auth: { user: credential.email, pass: credential.password },
    });
    const receiverList = typeof receivers === "string" ? receivers.split(",").map((e: string) => e.trim()).filter(Boolean) : receivers;
    const sendPromises = receiverList.map((to: string) =>
      transporter.sendMail({ from: credential.email, to, subject: template.subject, html: template.body })
    );
    await Promise.all(sendPromises);
    return new ApiResponse(res, 200, { sentTo: receiverList }, "Emails sent successfully.");
  });

    getEmailDropdown = asyncHandler(async (req: Request, res: Response) => {
  const jobProfiles = await EmailTemplate.find({
    userId: req.userId,
    isActive: true,
  })
    .select("_id associatedRole")
    .sort({ createdAt: -1 });

  const dropdown = jobProfiles.map((profile) => ({
    value: profile._id.toString(),
    label: profile.associatedRole,
  }));

  return new ApiResponse(
    res,
    200,
    dropdown,
    "Email Template dropdown retrieved successfully."
  );
});
}

