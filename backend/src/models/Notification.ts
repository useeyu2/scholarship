import mongoose, { Schema, Document } from "mongoose";

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  type: "application_status" | "deadline_reminder" | "new_match" | "message" | "general";
  title: string;
  content: string;
  relatedEntityId?: mongoose.Types.ObjectId;
  relatedEntityType?: string;
  read: boolean;
  readAt?: Date;
  createdAt: Date;
}

const NotificationSchema: Schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["application_status", "deadline_reminder", "new_match", "message", "general"],
      required: true,
    },
    title: { type: String, required: true },
    content: { type: String, required: true },
    relatedEntityId: { type: Schema.Types.ObjectId },
    relatedEntityType: { type: String },
    read: { type: Boolean, default: false },
    readAt: { type: Date },
  },
  { timestamps: true }
);

NotificationSchema.index({ userId: 1, createdAt: -1 });
NotificationSchema.index({ userId: 1, read: 1 });

export default mongoose.model<INotification>("Notification", NotificationSchema);
