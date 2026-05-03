import { Response } from "express";
import Bookmark from "../models/Bookmark";
import Opportunity from "../models/Opportunity";
import { AuthRequest } from "../middleware/auth";

export const addBookmark = async (req: AuthRequest, res: Response) => {
  try {
    const opportunity = await Opportunity.findById(req.params.opportunityId);
    if (!opportunity) return res.status(404).json({ message: "Opportunity not found." });

    const existing = await Bookmark.findOne({
      userId: req.user!.userId,
      opportunityId: req.params.opportunityId,
    });
    if (existing) return res.status(409).json({ message: "Already bookmarked." });

    const bookmark = new Bookmark({ userId: req.user!.userId, opportunityId: req.params.opportunityId });
    await bookmark.save();
    res.status(201).json({ message: "Bookmarked.", bookmark });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

export const removeBookmark = async (req: AuthRequest, res: Response) => {
  try {
    const result = await Bookmark.findOneAndDelete({
      userId: req.user!.userId,
      opportunityId: req.params.opportunityId,
    });
    if (!result) return res.status(404).json({ message: "Bookmark not found." });
    res.json({ message: "Bookmark removed." });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

export const getMyBookmarks = async (req: AuthRequest, res: Response) => {
  try {
    const bookmarks = await Bookmark.find({ userId: req.user!.userId })
      .populate("opportunityId")
      .sort({ createdAt: -1 });
    const opportunities = bookmarks.map((b) => b.opportunityId);
    res.json(opportunities);
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

export const checkBookmark = async (req: AuthRequest, res: Response) => {
  try {
    const bookmark = await Bookmark.findOne({
      userId: req.user!.userId,
      opportunityId: req.params.opportunityId,
    });
    res.json({ bookmarked: !!bookmark });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};
