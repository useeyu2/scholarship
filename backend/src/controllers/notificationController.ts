import { Response } from "express";
import Notification from "../models/Notification";
import { AuthRequest } from "../middleware/auth";

export const getMyNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const { page = "1", limit = "20" } = req.query as Record<string, string>;
    const parsedPage = Number.parseInt(page, 10);
    const parsedLimit = Number.parseInt(limit, 10);
    const pageNum = Number.isFinite(parsedPage) ? Math.max(1, parsedPage) : 1;
    const limitNum = Number.isFinite(parsedLimit) ? Math.min(50, Math.max(1, parsedLimit)) : 20;

    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ userId: req.user!.userId })
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Notification.countDocuments({ userId: req.user!.userId, read: false }),
    ]);

    res.json({ notifications, unreadCount });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

export const markRead = async (req: AuthRequest, res: Response) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) return res.status(404).json({ message: "Notification not found." });
    if (notification.userId.toString() !== req.user!.userId) {
      return res.status(403).json({ message: "Not authorized." });
    }

    notification.read = true;
    notification.readAt = new Date();
    await notification.save();
    res.json(notification);
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

export const markAllRead = async (req: AuthRequest, res: Response) => {
  try {
    await Notification.updateMany(
      { userId: req.user!.userId, read: false },
      { $set: { read: true, readAt: new Date() } }
    );
    res.json({ message: "All notifications marked as read." });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};
