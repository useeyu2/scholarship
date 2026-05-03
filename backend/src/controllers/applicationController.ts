import { Response } from "express";
import Application from "../models/Application";
import Opportunity from "../models/Opportunity";
import Notification from "../models/Notification";
import { AuthRequest } from "../middleware/auth";

const requiresResumeUrl = (documents: string[]) =>
  documents.some((document) => /resume|cv/i.test(document));

const isHttpUrl = (value: string) => /^https?:\/\/\S+$/i.test(value);

export const applyToOpportunity = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user!.role !== "student") {
      return res.status(403).json({ message: "Only students can apply to opportunities." });
    }

    const opportunity = await Opportunity.findById(req.params.opportunityId);
    if (!opportunity) return res.status(404).json({ message: "Opportunity not found." });
    if (opportunity.status !== "published") {
      return res.status(400).json({ message: "This opportunity is not accepting applications." });
    }
    if (opportunity.deadlines.applicationDeadline < new Date()) {
      return res.status(400).json({ message: "Application deadline has passed." });
    }

    const coverLetter = typeof req.body.coverLetter === "string" ? req.body.coverLetter.trim() : "";
    const resumeUrl = typeof req.body.resumeUrl === "string" ? req.body.resumeUrl.trim() : "";
    const requiredDocuments = opportunity.requirements?.documents || [];

    if (coverLetter.length < 30) {
      return res.status(400).json({ message: "Cover letter must be at least 30 characters." });
    }
    if (requiresResumeUrl(requiredDocuments) && !resumeUrl) {
      return res.status(400).json({ message: "Resume URL is required for this opportunity." });
    }
    if (resumeUrl && !isHttpUrl(resumeUrl)) {
      return res.status(400).json({ message: "Resume URL must start with http:// or https://." });
    }

    const existing = await Application.findOne({
      opportunityId: req.params.opportunityId,
      applicantId: req.user!.userId,
    });
    if (existing) return res.status(409).json({ message: "You have already applied to this opportunity." });

    const application = new Application({
      opportunityId: req.params.opportunityId,
      applicantId: req.user!.userId,
      providerId: opportunity.providerId,
      resumeUrl,
      coverLetter,
      status: "submitted",
    });
    await application.save();

    await Opportunity.findByIdAndUpdate(req.params.opportunityId, { $inc: { applicationCount: 1 } });

    await Notification.create({
      userId: req.user!.userId,
      type: "application_status",
      title: "Application Submitted",
      content: `Your application for "${opportunity.title}" has been submitted.`,
      relatedEntityId: application._id,
      relatedEntityType: "Application",
    });

    res.status(201).json(application);
  } catch (err) {
    res.status(500).json({ message: "Server error submitting application." });
  }
};

export const getMyApplications = async (req: AuthRequest, res: Response) => {
  try {
    const applications = await Application.find({ applicantId: req.user!.userId })
      .populate("opportunityId", "title category deadlines status providerName")
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

export const getApplicationById = async (req: AuthRequest, res: Response) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate("opportunityId")
      .populate("applicantId", "-password");
    if (!application) return res.status(404).json({ message: "Application not found." });

    const isApplicant = application.applicantId._id.toString() === req.user!.userId;
    const isProvider = application.providerId.toString() === req.user!.userId;
    const isAdmin = req.user!.role === "admin";
    if (!isApplicant && !isProvider && !isAdmin) {
      return res.status(403).json({ message: "Not authorized." });
    }

    res.json(application);
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

export const getApplicationsForOpportunity = async (req: AuthRequest, res: Response) => {
  try {
    const opportunity = await Opportunity.findById(req.params.opportunityId);
    if (!opportunity) return res.status(404).json({ message: "Opportunity not found." });

    const isOwner = opportunity.providerId.toString() === req.user!.userId;
    const isAdmin = req.user!.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized." });
    }

    const applications = await Application.find({ opportunityId: req.params.opportunityId })
      .populate("applicantId", "-password")
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

export const updateApplicationDecision = async (req: AuthRequest, res: Response) => {
  try {
    const { status, feedback } = req.body;
    const validStatuses = ["under_review", "accepted", "rejected", "waitlisted"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status." });
    }

    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ message: "Application not found." });

    const isProvider = application.providerId.toString() === req.user!.userId;
    const isAdmin = req.user!.role === "admin";
    if (!isProvider && !isAdmin) {
      return res.status(403).json({ message: "Not authorized." });
    }

    const cleanFeedback = typeof feedback === "string" ? feedback.trim() : "";
    application.status = status;
    application.decision = { status, decidedAt: new Date(), feedback: cleanFeedback };
    await application.save();

    const opportunity = await Opportunity.findById(application.opportunityId).lean();
    const statusLabel: Record<string, string> = {
      accepted: "Congratulations! You have been accepted",
      rejected: "Unfortunately, your application was not successful",
      waitlisted: "You have been placed on the waitlist",
      under_review: "Your application is now under review",
    };

    await Notification.create({
      userId: application.applicantId,
      type: "application_status",
      title: "Application Update",
      content: `${statusLabel[status]} for "${opportunity?.title}".`,
      relatedEntityId: application._id,
      relatedEntityType: "Application",
    });

    res.json(application);
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};
