import mongoose, { Schema, Document } from "mongoose";

export interface IApplication extends Document {
  opportunityId: mongoose.Types.ObjectId;
  applicantId: mongoose.Types.ObjectId;
  providerId: mongoose.Types.ObjectId;
  status: "draft" | "submitted" | "under_review" | "accepted" | "rejected" | "waitlisted";
  resumeUrl?: string;
  coverLetter?: string;
  decision?: {
    status: string;
    decidedAt: Date;
    feedback?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ApplicationSchema: Schema = new Schema(
  {
    opportunityId: { type: Schema.Types.ObjectId, ref: "Opportunity", required: true },
    applicantId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    providerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["draft", "submitted", "under_review", "accepted", "rejected", "waitlisted"],
      default: "draft",
    },
    resumeUrl: { type: String },
    coverLetter: { type: String },
    decision: {
      status: { type: String },
      decidedAt: { type: Date },
      feedback: { type: String },
    },
  },
  { timestamps: true }
);

ApplicationSchema.index({ opportunityId: 1, applicantId: 1 }, { unique: true });
ApplicationSchema.index({ applicantId: 1, status: 1 });
ApplicationSchema.index({ providerId: 1, status: 1 });

export default mongoose.model<IApplication>("Application", ApplicationSchema);
