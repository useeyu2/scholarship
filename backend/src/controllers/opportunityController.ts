import { Request, Response } from "express";
import Opportunity from "../models/Opportunity";
import { AuthRequest } from "../middleware/auth";

const editableOpportunityFields = [
  "title",
  "description",
  "category",
  "subcategory",
  "providerName",
  "award",
  "eligibility",
  "location",
  "deadlines",
  "requirements",
  "tags",
  "externalLink",
  "image",
];

export const listOpportunities = async (req: Request, res: Response) => {
  try {
    const {
      q,
      category,
      location,
      educationLevel,
      fieldOfStudy,
      country,
      minAmount,
      maxAmount,
      page = "1",
      limit = "20",
    } = req.query as Record<string, string>;

    const filter: Record<string, any> = { status: "published" };

    if (q) {
      filter.$text = { $search: q };
    }
    if (category) filter.category = category;
    if (location) filter["location.type"] = location;
    if (country) filter["location.country"] = { $regex: country, $options: "i" };
    if (educationLevel) filter["eligibility.educationLevel"] = educationLevel;
    if (fieldOfStudy) filter["eligibility.fieldsOfStudy"] = { $regex: fieldOfStudy, $options: "i" };
    if (minAmount) filter["award.amount"] = { ...filter["award.amount"], $gte: Number(minAmount) };
    if (maxAmount) filter["award.amount"] = { ...filter["award.amount"], $lte: Number(maxAmount) };

    const parsedPage = Number.parseInt(page, 10);
    const parsedLimit = Number.parseInt(limit, 10);
    const pageNum = Number.isFinite(parsedPage) ? Math.max(1, parsedPage) : 1;
    const limitNum = Number.isFinite(parsedLimit) ? Math.min(50, Math.max(1, parsedLimit)) : 20;
    const skip = (pageNum - 1) * limitNum;

    const [opportunities, total] = await Promise.all([
      Opportunity.find(filter)
        .sort({ "deadlines.applicationDeadline": 1, createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Opportunity.countDocuments(filter),
    ]);

    res.json({
      opportunities,
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error fetching opportunities." });
  }
};

export const getOpportunity = async (req: Request, res: Response) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id).lean();
    if (!opportunity) return res.status(404).json({ message: "Opportunity not found." });

    await Opportunity.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    res.json(opportunity);
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

export const createOpportunity = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, category, providerName, award, eligibility, location, deadlines, requirements, tags, externalLink, image } = req.body;
    if (!title || !description || !category || !deadlines?.applicationDeadline) {
      return res.status(400).json({ message: "Missing required opportunity fields." });
    }

    const opportunity = new Opportunity({
      title,
      description,
      category,
      providerId: req.user!.userId,
      providerName: providerName || "Unknown Provider",
      award,
      eligibility,
      location,
      deadlines,
      requirements,
      tags,
      externalLink,
      image,
      status: req.user!.role === "admin" ? "published" : "draft",
    });
    await opportunity.save();
    res.status(201).json(opportunity);
  } catch (err) {
    res.status(500).json({ message: "Server error creating opportunity." });
  }
};

export const updateOpportunity = async (req: AuthRequest, res: Response) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);
    if (!opportunity) return res.status(404).json({ message: "Opportunity not found." });

    const isOwner = opportunity.providerId.toString() === req.user!.userId;
    const isAdmin = req.user!.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized to update this opportunity." });
    }

    for (const field of editableOpportunityFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        opportunity.set(field, req.body[field]);
      }
    }
    await opportunity.save();
    res.json(opportunity);
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

export const publishOpportunity = async (req: AuthRequest, res: Response) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);
    if (!opportunity) return res.status(404).json({ message: "Opportunity not found." });

    const isAdmin = req.user!.role === "admin";
    if (!isAdmin) {
      return res.status(403).json({ message: "Only admins can publish opportunities." });
    }

    opportunity.status = "published";
    opportunity.isVerified = true;
    await opportunity.save();
    res.json({ message: "Opportunity published.", opportunity });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

export const deleteOpportunity = async (req: AuthRequest, res: Response) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);
    if (!opportunity) return res.status(404).json({ message: "Opportunity not found." });

    const isOwner = opportunity.providerId.toString() === req.user!.userId;
    const isAdmin = req.user!.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized." });
    }

    await opportunity.deleteOne();
    res.json({ message: "Opportunity deleted." });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

export const getMyOpportunities = async (req: AuthRequest, res: Response) => {
  try {
    const opportunities = await Opportunity.find({ providerId: req.user!.userId }).sort({ createdAt: -1 });
    res.json(opportunities);
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

export const listAdminOpportunities = async (req: AuthRequest, res: Response) => {
  try {
    const { status = "draft" } = req.query as Record<string, string>;
    const validStatuses = ["draft", "published", "closed", "archived", "all"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid opportunity status." });
    }

    const filter = status === "all" ? {} : { status };
    const opportunities = await Opportunity.find(filter)
      .sort({ createdAt: -1 })
      .populate("providerId", "email firstName lastName role")
      .lean();

    res.json(opportunities);
  } catch (err) {
    res.status(500).json({ message: "Server error fetching opportunities." });
  }
};
