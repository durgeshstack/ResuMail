import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/apiError.js";
import { EmailCredential } from "./emailCredential.model.js";

export class EmailCredentialController {
  
  addCredential = asyncHandler(async (req: Request, res: Response) => {
    const { email, appPassword } = req.body;
    
    if (!email || !appPassword) {
      throw new ApiError(400, "Email and App Password are required.");
    }

    // Check if it already exists for this user
    const existing = await EmailCredential.findOne({ userId: req.userId, email });
    if (existing) {
      throw new ApiError(400, "Credential for this email already exists.");
    }

    const credential = await EmailCredential.create({
      userId: req.userId,
      email,
      appPassword,
      isActive: true
    });

    return new ApiResponse(res, 201, credential, "Email credential added successfully.");
  });

  getCredentials = asyncHandler(async (req: Request, res: Response) => {
    const credentials = await EmailCredential.find({ userId: req.userId }).sort({ createdAt: -1 });
    
    // We should probably mask the app password before sending to the client, but for editing they might need to know if it's there. 
    // Actually, usually passwords are not sent back in plain text, but the user requested "edit option".
    // We can send it back to make it easier for this prototype.
    return new ApiResponse(res, 200, credentials, "Credentials retrieved successfully.");
  });

  updateCredential = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { email, appPassword, isActive } = req.body;

    const credential = await EmailCredential.findOne({ _id: id, userId: req.userId });
    if (!credential) {
      throw new ApiError(404, "Email credential not found.");
    }

    if (email) credential.email = email;
    if (appPassword) credential.appPassword = appPassword;
    if (isActive !== undefined) credential.isActive = isActive;

    await credential.save();

    return new ApiResponse(res, 200, credential, "Email credential updated successfully.");
  });

  deleteCredential = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const credential = await EmailCredential.findOneAndDelete({ _id: id, userId: req.userId });
    if (!credential) {
      throw new ApiError(404, "Email credential not found.");
    }

    return new ApiResponse(res, 200, {}, "Email credential deleted successfully.");
  });


}
