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
    type: { type: String, enum: ["Day", "Boarding", "Day-cum-Boarding", "Online"], index: true },
    boards: [String],
    grades: String,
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
      schoolId: "sch-1",
      authorName: "Ananya Sharma",
      relation: "Parent · Class 4",
      rating: 5,
      title: "Strong STEM clubs and attentive teachers",
      comment: "My daughter loves the robotics lab and the bus tracking app gives great peace of mind.",
      createdAt: new Date("2026-10-12").toISOString(),
    },
    {
      _id: "rev-2",
      schoolId: "sch-2",
      authorName: "Rajeev Verma",
      relation: "Parent · Class 7",
      rating: 5,
      title: "Thoughtful inquiry-based curriculum",
      comment: "Projects focus on real-world thinking rather than rote memorization. Highly recommended.",
      createdAt: new Date("2026-11-02").toISOString(),
    },
    {
      _id: "rev-3",
      schoolId: "sch-3",
      authorName: "Meera Nair",
      relation: "Parent · Grade 6",
      rating: 5,
      title: "World-class campus and leadership mentorship",
      comment: "Transitioning from abroad to Bangalore was effortless thanks to the pastoral care team.",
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
    const count = await SchoolModel.countDocuments();
    if (count === 0) {
      await SchoolModel.insertMany(SEED_SCHOOLS);
    }
    const existingDemo = await UserModel.findOne({ email: "parent@educompass.in" });
    if (!existingDemo) {
      await UserModel.create({
        name: "Aarav Mehta",
        email: "parent@educompass.in",
        phone: "+91 98765 43210",
        city: "Delhi",
        passwordHash: demoPasswordHash,
        shortlist: ["sch-1", "sch-2"],
        childProfile: {
          childName: "Riya Mehta",
          dob: "2023-01-14",
          targetClass: "Nursery",
          preferredBoard: "CBSE",
          annualBudgetLakhs: 3.0,
        },
      });
    }
    const revCount = await ReviewModel.countDocuments();
    if (revCount === 0) {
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
      city: "Delhi",
      passwordHash: demoPasswordHash,
      role: "parent",
      shortlist: ["sch-1", "sch-2"],
      childProfile: {
        childName: "Riya Mehta",
        dob: "2023-01-14",
        targetClass: "Nursery",
        preferredBoard: "CBSE",
        annualBudgetLakhs: 3.0,
      },
      createdAt: new Date().toISOString(),
    });
  }
}
