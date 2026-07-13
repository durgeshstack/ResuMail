import { Schema, model, Document } from "mongoose";
import bcrypt from "bcrypt";
import mongoose from "mongoose";

interface IJobProfile extends Document {
  userId: mongoose.Types.ObjectId;
  resumeUrl: string;
  resumeText?: string;
  targetRoles: string[];
  links?: string[];
  skills: string[];
  isActive: boolean;
  updatedAt: Date;

  createdAt: Date;
}

const jobProfileSchema = new Schema<IJobProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    resumeUrl: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    resumeText: { type: String },
    links: [{ type: String, required: false }],
    targetRoles: [{ type: String, required: true }],
    skills: [{ type: String }],
  },
  { timestamps: true },
);

export const JobProfile =
  mongoose.models.JobProfile ||
  model<IJobProfile>("JobProfile", jobProfileSchema);
