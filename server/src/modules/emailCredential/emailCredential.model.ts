import mongoose, { Schema, Document } from 'mongoose';

export interface IEmailCredential extends Document {
  userId: mongoose.Types.ObjectId;
  email: string;
  appPassword: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EmailCredentialSchema = new Schema<IEmailCredential>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  email: { type: String, required: true },
  appPassword: { type: String, required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

EmailCredentialSchema.index({ userId: 1, email: 1 }, { unique: true });

export const EmailCredential = mongoose.models.EmailCredential || mongoose.model<IEmailCredential>('EmailCredential', EmailCredentialSchema);
