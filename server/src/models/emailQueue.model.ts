import { Schema, model, Document } from 'mongoose';

export interface EmailQueueDoc extends Document {
  profileId: string;
  templateId: string;
  receivers: string; // comma separated list
  status: 'pending' | 'sending' | 'success' | 'failed';
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const EmailQueueSchema = new Schema<EmailQueueDoc>(
  {
    profileId: { type: String, required: true },
    templateId: { type: String, required: true },
    receivers: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'sending', 'success', 'failed'],
      default: 'pending',
    },
    error: { type: String },
  },
  { timestamps: true }
);

export const EmailQueue = model<EmailQueueDoc>('EmailQueue', EmailQueueSchema);
