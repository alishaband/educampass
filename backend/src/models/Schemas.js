import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { SEED_SCHOOLS } from "../seed/schoolsData.js";

const schoolSchema = new mongoose.Schema(
  {
    _id: { type: String },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    tagline: String,
    locality: String,
    city: { type: String, index: true },
    state: String,
    suburbanZone: String,
    type: { type: String, index: true },
    boards: [String],
    grades: String,
    websiteUrl: String,
    fees: {
      annualTuitionLakhs: Number,
      admissionFee: Number,
      applicationFee: Number,
      transportMonthly: Number,
    },
    rating: {
      overall: Number,
      academics: Number,
      infrastructure: Number,
      safety: Number,
      extracurricular: Number,
      reviewCount: Number,
    },
    studentTeacherRatio: String,
    establishedYear: Number,
    campusAcres: Number,
    coedStatus: String,
    admissionStatus: String,
    admissionDeadline: String,
    ageCriteria: String,
    documentsRequired: [String],
    facilities: [String],
    highlights: [String],
    pointCriteria: {
      maxPoints: Number,
      distanceWithin3km: Number,
      distance3to6km: Number,
      sibling: Number,
      alumni: Number,
      firstChild: Number,
    },
    themeColor: String,
    badge: String,
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    city: { type: String, default: "Delhi" },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["parent", "admin"], default: "parent" },
    shortlist: [{ type: String }],
    childProfile: {
      childName: { type: String, default: "" },
      dob: { type: String, default: "" },
      targetClass: { type: String, default: "Nursery" },
      preferredBoard: { type: String, default: "CBSE" },
      annualBudgetLakhs: { type: Number, default: 3.5 },
    },
  },
  { timestamps: true }
);

const applicationSchema = new mongoose.Schema(
  {
    applicationNumber: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    schoolIds: [{ type: String, required: true }],
    schoolsSnapshot: [
      {
        schoolId: String,
        name: String,
        city: String,
        applicationFee: Number,
        status: {
          type: String,
          enum: ["Payment Verified", "Docs Under Review", "Interaction Scheduled", "Offer Received"],
          default: "Payment Verified",
        },
      },
    ],
    studentDetails: {
      studentName: { type: String, required: true },
      dob: { type: String, required: true },
      gender: { type: String, default: "Prefer not to say" },
      targetGrade: { type: String, required: true },
      academicYear: { type: String, default: "2027-28" },
      previousSchool: { type: String, default: "" },
    },
    parentDetails: {
      guardianName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
    },
    paymentStatus: { type: String, enum: ["Pending", "Paid", "Failed"], default: "Pending" },
    paymentId: { type: String, default: "" },
    orderId: { type: String, default: "" },
    totalAmount: { type: Number, required: true },
  },
  { timestamps: true }
);

const paymentSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    paymentId: { type: String, default: "" },
    signature: { type: String, default: "" },
    userId: { type: String, required: true },
    schoolIds: [String],
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    method: { type: String, default: "UPI" },
    status: { type: String, enum: ["created", "captured", "failed"], default: "created" },
    receiptNumber: { type: String, default: "" },
  },
  { timestamps: true }
);

const reviewSchema = new mongoose.Schema(
  {
    schoolId: { type: String, required: true, index: true },
    userId: { type: String, default: "guest" },
    authorName: { type: String, required: true },
    relation: { type: String, default: "Verified Parent" },
    rating: { type: Number, min: 1, max: 5, required: true },
    title: { type: String, required: true },
    comment: { type: String, required: true },
  },
  { timestamps: true }
);

const counselingSchema = new mongoose.Schema(
  {
    parentName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: "" },
    city: { type: String, default: "Delhi" },
    targetClass: { type: String, required: true },
    notes: { type: String, default: "" },
    status: { type: String, default: "Scheduled" },
  },
  { timestamps: true }
);

export const SchoolModel = mongoose.models.School || mongoose.model("School", schoolSchema);
export const UserModel = mongoose.models.User || mongoose.model("User", userSchema);
export const ApplicationModel = mongoose.models.Application || mongoose.model("Application", applicationSchema);
export const PaymentModel = mongoose.models.Payment || mongoose.model("Payment", paymentSchema);
export const ReviewModel = mongoose.models.Review || mongoose.model("Review", reviewSchema);
export const CounselingModel = mongoose.models.Counseling || mongoose.model("Counseling", counselingSchema);

// Resilient In-Memory Store fallback when MongoDB isn't running locally or in serverless preview
export const memoryStore = {
  connectedToMongo: false,
  schools: structuredClone(SEED_SCHOOLS),
  users: [],
  applications: [],
  payments: [],
  reviews: [
    {
      _id: "rev-1",
      schoolId: "col-1",
      authorName: "Ananya Deshmukh",
      relation: "B.Sc CS Student · Mithibai",
      rating: 5,
      title: "Vibrant autonomous campus right in Vile Parle",
      comment: "Great faculty, modern computer labs, and Kshitij fest brings the whole suburban student community together.",
      createdAt: new Date("2026-10-12").toISOString(),
    },
    {
      _id: "rev-2",
      schoolId: "col-5",
      authorName: "Rohan Kulkarni",
      relation: "B.Tech CS Parent · SPIT Andheri",
      rating: 5,
      title: "Unbeatable coding culture & 47-acre green campus",
      comment: "Very strong MHT-CET peer group, active hackathons, and excellent software placements.",
      createdAt: new Date("2026-11-02").toISOString(),
    },
    {
      _id: "rev-3",
      schoolId: "col-14",
      authorName: "Meera Nair",
      relation: "Parent · Vidyavihar Campus",
      rating: 5,
      title: "60-acre university campus walkable from Vidyavihar station",
      comment: "Clean, safe, traffic-free campus with Olympic-grade sports facilities and great startup mentorship.",
      createdAt: new Date("2026-11-18").toISOString(),
    },
  ],
  counseling: [],
};

let demoSeeded = false;
export async function ensureDemoUserAndSeed() {
  if (demoSeeded) return;
  demoSeeded = true;
  const demoPasswordHash = await bcrypt.hash("Parent@123", 10);

  if (memoryStore.connectedToMongo) {
    const hasSuburbanCollege = await SchoolModel.findOne({ _id: "col-1" });
    const count = await SchoolModel.countDocuments();
    if (count === 0 || !hasSuburbanCollege) {
      await SchoolModel.deleteMany({});
      await SchoolModel.insertMany(SEED_SCHOOLS);
    }
    const existingDemo = await UserModel.findOne({ email: "parent@educompass.in" });
    if (!existingDemo) {
      await UserModel.create({
        name: "Aarav Mehta",
        email: "parent@educompass.in",
        phone: "+91 98765 43210",
        city: "Vile Parle",
        passwordHash: demoPasswordHash,
        shortlist: ["col-1", "col-5"],
        childProfile: {
          childName: "Riya Mehta",
          dob: "2009-01-14",
          targetClass: "FYJC (11th) / B.Tech",
          preferredBoard: "Science",
          annualBudgetLakhs: 2.5,
        },
      });
    }
    const revCount = await ReviewModel.countDocuments();
    if (revCount === 0 || !hasSuburbanCollege) {
      await ReviewModel.deleteMany({});
      await ReviewModel.insertMany(
        memoryStore.reviews.map(({ _id, ...rest }) => rest)
      );
    }
  } else {
    memoryStore.users.push({
      _id: "usr-demo-1",
      name: "Aarav Mehta",
      email: "parent@educompass.in",
      phone: "+91 98765 43210",
      city: "Vile Parle",
      passwordHash: demoPasswordHash,
      role: "parent",
      shortlist: ["col-1", "col-5"],
      childProfile: {
        childName: "Riya Mehta",
        dob: "2009-01-14",
        targetClass: "FYJC (11th) / B.Tech",
        preferredBoard: "Science",
        annualBudgetLakhs: 2.5,
      },
      createdAt: new Date().toISOString(),
    });
  }
}
