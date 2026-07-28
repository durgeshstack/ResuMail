import mongoose, { Schema, Document } from 'mongoose';

export interface IEmailTemplate extends Document {
  userId: mongoose.Types.ObjectId;
  profileId: mongoose.Types.ObjectId;
  associatedRole: string; 
  subject: string;      
  body: string;           
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EmailTemplateSchema = new Schema<IEmailTemplate>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  profileId: { type: Schema.Types.ObjectId, ref: 'JobProfile', required: true },
  associatedRole: { type: String, required: true },
  subject: { type: String, required: true },
  body: { type: String, required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });


EmailTemplateSchema.index({ userId: 1, associatedRole: 1 });

export const EmailTemplate = mongoose.models.EmailTemplate || mongoose.model<IEmailTemplate>('EmailTemplate', EmailTemplateSchema);