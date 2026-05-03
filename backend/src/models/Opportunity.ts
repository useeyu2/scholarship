import mongoose, { Schema, Document } from "mongoose";

export interface IOpportunity extends Document {
  title: string;
  description: string;
  category: "scholarship" | "grant" | "internship" | "fellowship" | "job";
  subcategory?: string;
  providerId: mongoose.Types.ObjectId;
  providerName: string;
  award: {
    type: "cash" | "tuition" | "stipend" | "other";
    amount?: number;
    currency: string;
  };
  eligibility: {
    minGPA?: number;
    maxAge?: number;
    fieldsOfStudy: string[];
    countries: string[];
    educationLevel: string[];
  };
  location: {
    type: "on-site" | "remote" | "hybrid";
    city?: string;
    country?: string;
  };
  deadlines: {
    applicationDeadline: Date;
    decisionDate?: Date;
    startDate?: Date;
  };
  requirements: {
    documents: string[];
    recommendationLettersRequired: number;
  };
  image?: string;
  views: number;
  applicationCount: number;
  status: "draft" | "published" | "closed" | "archived";
  tags: string[];
  isVerified: boolean;
  externalLink?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OpportunitySchema: Schema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ["scholarship", "grant", "internship", "fellowship", "job"],
      required: true,
    },
    subcategory: { type: String },
    providerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    providerName: { type: String, required: true },
    award: {
      type: { type: String, enum: ["cash", "tuition", "stipend", "other"], default: "other" },
      amount: { type: Number },
      currency: { type: String, default: "NGN" },
    },
    eligibility: {
      minGPA: { type: Number },
      maxAge: { type: Number },
      fieldsOfStudy: { type: [String], default: [] },
      countries: { type: [String], default: [] },
      educationLevel: { type: [String], default: [] },
    },
    location: {
      type: { type: String, enum: ["on-site", "remote", "hybrid"], default: "remote" },
      city: { type: String },
      country: { type: String },
    },
    deadlines: {
      applicationDeadline: { type: Date, required: true },
      decisionDate: { type: Date },
      startDate: { type: Date },
    },
    requirements: {
      documents: { type: [String], default: [] },
      recommendationLettersRequired: { type: Number, default: 0 },
    },
    image: { type: String },
    views: { type: Number, default: 0 },
    applicationCount: { type: Number, default: 0 },
    status: { type: String, enum: ["draft", "published", "closed", "archived"], default: "draft" },
    tags: { type: [String], default: [] },
    isVerified: { type: Boolean, default: false },
    externalLink: { type: String },
  },
  { timestamps: true }
);

OpportunitySchema.index({ title: "text", description: "text" });
OpportunitySchema.index({ category: 1, status: 1 });
OpportunitySchema.index({ "deadlines.applicationDeadline": 1 });
OpportunitySchema.index({ tags: 1 });

export default mongoose.model<IOpportunity>("Opportunity", OpportunitySchema);
