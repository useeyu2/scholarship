import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User";
import Opportunity from "../models/Opportunity";

dotenv.config();

const MONGO_URI = process.env.MONGODB_URI || "";

const run = async () => {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB");

  await User.deleteMany({ email: { $in: ["admin@scholink.ng", "provider@unilag.edu.ng"] } });

  const adminPass = await bcrypt.hash("Admin1234!", 12);
  const admin = await User.create({
    email: "admin@scholink.ng",
    password: adminPass,
    firstName: "Admin",
    lastName: "ScholarLink",
    role: "admin",
  });

  const providerPass = await bcrypt.hash("Provider1234!", 12);
  const provider = await User.create({
    email: "provider@unilag.edu.ng",
    password: providerPass,
    firstName: "UNILAG",
    lastName: "Scholarships",
    role: "institution",
  });

  const opportunities = [
    {
      title: "NNPC/SNEPCo National University Scholarship",
      description: "The NNPC/SNEPCo National University Scholarship is open to Nigerian students studying in Nigerian universities. It covers tuition and provides a monthly stipend to support academic excellence.",
      category: "scholarship",
      providerId: provider._id,
      providerName: "NNPC / SNEPCo",
      award: { type: "tuition", amount: 500000, currency: "NGN" },
      eligibility: { minGPA: 3.5, maxAge: 27, fieldsOfStudy: ["Engineering", "Geosciences", "Physics"], countries: ["Nigeria"], educationLevel: ["Undergraduate"] },
      location: { type: "on-site", country: "Nigeria" },
      deadlines: { applicationDeadline: new Date("2026-07-31") },
      requirements: { documents: ["transcript", "recommendation", "essay"], recommendationLettersRequired: 2 },
      tags: ["engineering", "nigeria", "fully-funded"],
      status: "published",
      isVerified: true,
    },
    {
      title: "MTN Foundation Scholarship Programme",
      description: "MTN Foundation awards scholarships to academically outstanding students from low-income families across Nigeria. The award covers tuition fees for the full academic year.",
      category: "scholarship",
      providerId: provider._id,
      providerName: "MTN Foundation Nigeria",
      award: { type: "tuition", amount: 200000, currency: "NGN" },
      eligibility: { minGPA: 3.5, maxAge: 26, fieldsOfStudy: [], countries: ["Nigeria"], educationLevel: ["Undergraduate"] },
      location: { type: "on-site", country: "Nigeria" },
      deadlines: { applicationDeadline: new Date("2026-06-30") },
      requirements: { documents: ["transcript", "recommendation", "essay"], recommendationLettersRequired: 1 },
      tags: ["tuition", "nigeria", "low-income"],
      status: "published",
      isVerified: true,
    },
    {
      title: "Chevening Scholarship – Nigeria",
      description: "Chevening is the UK government's international awards programme. It funds outstanding emerging leaders from Nigeria to pursue a fully-funded one-year master's degree in any subject at any UK university.",
      category: "scholarship",
      providerId: admin._id,
      providerName: "UK Foreign Commonwealth & Development Office",
      award: { type: "tuition", amount: 0, currency: "GBP" },
      eligibility: { minGPA: 3.0, maxAge: 40, fieldsOfStudy: [], countries: ["Nigeria"], educationLevel: ["Graduate"] },
      location: { type: "on-site", city: "United Kingdom", country: "United Kingdom" },
      deadlines: { applicationDeadline: new Date("2026-11-05") },
      requirements: { documents: ["resume", "essay", "recommendation"], recommendationLettersRequired: 2 },
      tags: ["uk", "masters", "fully-funded", "international"],
      externalLink: "https://www.chevening.org",
      status: "published",
      isVerified: true,
    },
    {
      title: "Google Software Engineering Internship – Africa",
      description: "Google offers software engineering internships for students from Africa at its offices across the continent. Interns work on real products and are mentored by Googlers.",
      category: "internship",
      providerId: admin._id,
      providerName: "Google",
      award: { type: "stipend", amount: 3000, currency: "USD" },
      eligibility: { maxAge: 28, fieldsOfStudy: ["Computer Science", "Software Engineering", "Information Technology"], countries: [], educationLevel: ["Undergraduate", "Graduate"] },
      location: { type: "on-site", city: "Lagos / Nairobi", country: "Nigeria" },
      deadlines: { applicationDeadline: new Date("2026-08-15") },
      requirements: { documents: ["resume", "transcript"], recommendationLettersRequired: 0 },
      tags: ["tech", "internship", "google", "africa"],
      externalLink: "https://careers.google.com",
      status: "published",
      isVerified: true,
    },
    {
      title: "Commonwealth Shared Scholarship",
      description: "Commonwealth Shared Scholarships are for candidates from developing Commonwealth countries, including Nigeria. They are for full-time master's degrees at UK universities and are fully funded.",
      category: "scholarship",
      providerId: admin._id,
      providerName: "Commonwealth Scholarship Commission",
      award: { type: "tuition", amount: 0, currency: "GBP" },
      eligibility: { minGPA: 3.2, maxAge: 35, fieldsOfStudy: [], countries: ["Nigeria"], educationLevel: ["Graduate"] },
      location: { type: "on-site", country: "United Kingdom" },
      deadlines: { applicationDeadline: new Date("2026-12-15") },
      requirements: { documents: ["resume", "essay", "recommendation", "transcript"], recommendationLettersRequired: 3 },
      tags: ["uk", "commonwealth", "masters", "fully-funded"],
      status: "published",
      isVerified: true,
    },
    {
      title: "Zenith Bank Graduate Trainee Programme",
      description: "Zenith Bank invites fresh graduates to apply for its Graduate Trainee Programme. Successful candidates will undergo a comprehensive training programme and be placed in various departments.",
      category: "job",
      providerId: admin._id,
      providerName: "Zenith Bank Plc",
      award: { type: "stipend", amount: 0, currency: "NGN" },
      eligibility: { minGPA: 3.0, maxAge: 27, fieldsOfStudy: [], countries: ["Nigeria"], educationLevel: ["Undergraduate"] },
      location: { type: "on-site", city: "Lagos", country: "Nigeria" },
      deadlines: { applicationDeadline: new Date("2026-05-31") },
      requirements: { documents: ["resume", "transcript"], recommendationLettersRequired: 0 },
      tags: ["banking", "graduate", "lagos", "nigeria"],
      status: "published",
      isVerified: true,
    },
    {
      title: "Dangote Foundation Scholarship",
      description: "The Aliko Dangote Foundation awards merit-based scholarships to outstanding Nigerian students from low-income families to pursue undergraduate studies at accredited Nigerian universities.",
      category: "scholarship",
      providerId: admin._id,
      providerName: "Aliko Dangote Foundation",
      award: { type: "tuition", amount: 300000, currency: "NGN" },
      eligibility: { minGPA: 3.5, maxAge: 25, fieldsOfStudy: [], countries: ["Nigeria"], educationLevel: ["Undergraduate"] },
      location: { type: "on-site", country: "Nigeria" },
      deadlines: { applicationDeadline: new Date("2026-06-15") },
      requirements: { documents: ["transcript", "recommendation", "essay"], recommendationLettersRequired: 1 },
      tags: ["nigeria", "merit-based", "undergraduate"],
      status: "published",
      isVerified: true,
    },
    {
      title: "YALI Regional Leadership Center West Africa Fellowship",
      description: "The Young African Leaders Initiative (YALI) fellowship is for young African leaders aged 25–35 to develop leadership skills, network, and drive positive change in their communities.",
      category: "fellowship",
      providerId: admin._id,
      providerName: "U.S. Embassy / YALI",
      award: { type: "stipend", amount: 0, currency: "USD" },
      eligibility: { maxAge: 35, fieldsOfStudy: [], countries: ["Nigeria", "Ghana", "Senegal"], educationLevel: ["Undergraduate", "Graduate"] },
      location: { type: "on-site", city: "Accra", country: "Ghana" },
      deadlines: { applicationDeadline: new Date("2026-09-01") },
      requirements: { documents: ["resume", "essay"], recommendationLettersRequired: 1 },
      tags: ["leadership", "fellowship", "africa", "yali"],
      status: "published",
      isVerified: true,
    },
    {
      title: "Access Bank Remote Graduate Analyst (Remote)",
      description: "Access Bank is hiring remote Graduate Analysts to support its digital banking division. This is an entry-level role open to recent graduates across Nigeria.",
      category: "job",
      providerId: admin._id,
      providerName: "Access Bank Plc",
      award: { type: "stipend", amount: 0, currency: "NGN" },
      eligibility: { minGPA: 2.8, maxAge: 28, fieldsOfStudy: ["Computer Science", "Finance", "Business Administration"], countries: ["Nigeria"], educationLevel: ["Undergraduate"] },
      location: { type: "remote", country: "Nigeria" },
      deadlines: { applicationDeadline: new Date("2026-05-20") },
      requirements: { documents: ["resume"], recommendationLettersRequired: 0 },
      tags: ["remote", "banking", "nigeria", "graduate"],
      status: "published",
      isVerified: true,
    },
    {
      title: "Shell LiveWIRE Business Development Grant",
      description: "Shell LiveWIRE supports young Nigerian entrepreneurs with grants and business development resources to grow sustainable businesses. Open to entrepreneurs aged 18–35.",
      category: "grant",
      providerId: admin._id,
      providerName: "Shell Nigeria",
      award: { type: "cash", amount: 2000000, currency: "NGN" },
      eligibility: { maxAge: 35, fieldsOfStudy: [], countries: ["Nigeria"], educationLevel: [] },
      location: { type: "on-site", country: "Nigeria" },
      deadlines: { applicationDeadline: new Date("2026-07-01") },
      requirements: { documents: ["resume", "essay"], recommendationLettersRequired: 0 },
      tags: ["grant", "entrepreneurship", "nigeria", "shell"],
      status: "published",
      isVerified: true,
    },
    {
      title: "Mastercard Foundation Scholars Program",
      description: "The Mastercard Foundation Scholars Program provides academically talented yet economically disadvantaged young Africans with access to quality higher education and leadership training.",
      category: "scholarship",
      providerId: admin._id,
      providerName: "Mastercard Foundation",
      award: { type: "tuition", amount: 0, currency: "USD" },
      eligibility: { minGPA: 3.3, maxAge: 30, fieldsOfStudy: [], countries: ["Nigeria", "Kenya", "Ghana", "Rwanda"], educationLevel: ["Undergraduate", "Graduate"] },
      location: { type: "on-site", country: "Various" },
      deadlines: { applicationDeadline: new Date("2026-10-31") },
      requirements: { documents: ["transcript", "recommendation", "essay"], recommendationLettersRequired: 2 },
      tags: ["africa", "scholarship", "mastercard", "fully-funded"],
      status: "published",
      isVerified: true,
    },
    {
      title: "Andela Software Engineering Fellowship",
      description: "Andela's fellowship connects talented African software engineers with global companies. Fellows receive training, mentorship, and paid remote work experience.",
      category: "fellowship",
      providerId: admin._id,
      providerName: "Andela",
      award: { type: "stipend", amount: 2500, currency: "USD" },
      eligibility: { maxAge: 40, fieldsOfStudy: ["Computer Science", "Software Engineering"], countries: [], educationLevel: ["Undergraduate", "Graduate", "Other"] },
      location: { type: "remote" },
      deadlines: { applicationDeadline: new Date("2026-06-01") },
      requirements: { documents: ["resume"], recommendationLettersRequired: 0 },
      tags: ["tech", "remote", "fellowship", "africa", "andela"],
      status: "published",
      isVerified: true,
    },
  ];

  await Opportunity.deleteMany({ title: { $in: opportunities.map((opportunity) => opportunity.title) } });
  await Opportunity.insertMany(opportunities);
  console.log(`Seeded ${opportunities.length} opportunities.`);
  console.log("Admin credentials: admin@scholink.ng / Admin1234!");
  console.log("Provider credentials: provider@unilag.edu.ng / Provider1234!");
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
