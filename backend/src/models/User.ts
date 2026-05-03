import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: "student" | "institution" | "organization" | "admin";
  profilePicture?: string;
  bio?: string;
  phone?: string;
  skills: string[];
  interests: string[];
  educationLevel?: "SSCE" | "Undergraduate" | "Graduate" | "Other";
  fieldOfStudy?: string;
  locationPreference?: string;
  isEmailVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    role: { type: String, enum: ["student", "institution", "organization", "admin"], required: true },
    profilePicture: { type: String },
    bio: { type: String, maxlength: 500 },
    phone: { type: String },
    skills: { type: [String], default: [] },
    interests: { type: [String], default: [] },
    educationLevel: { type: String, enum: ["SSCE", "Undergraduate", "Graduate", "Other"] },
    fieldOfStudy: { type: String },
    locationPreference: { type: String },
    isEmailVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

UserSchema.index({ role: 1 });

export default mongoose.model<IUser>("User", UserSchema);
