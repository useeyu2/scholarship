import mongoose, { Schema, Document } from "mongoose";

export interface IBookmark extends Document {
  userId: mongoose.Types.ObjectId;
  opportunityId: mongoose.Types.ObjectId;
  createdAt: Date;
}

const BookmarkSchema: Schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    opportunityId: { type: Schema.Types.ObjectId, ref: "Opportunity", required: true },
  },
  { timestamps: true }
);

BookmarkSchema.index({ userId: 1, opportunityId: 1 }, { unique: true });
BookmarkSchema.index({ userId: 1 });

export default mongoose.model<IBookmark>("Bookmark", BookmarkSchema);
