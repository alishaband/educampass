import {
  SchoolModel,
  UserModel,
  ApplicationModel,
  PaymentModel,
  ReviewModel,
  CounselingModel,
  memoryStore,
} from "../models/Schemas.js";

function sanitizeUser(user) {
  if (!user) return null;
  const obj = typeof user.toObject === "function" ? user.toObject() : { ...user };
  delete obj.passwordHash;
  return obj;
}

export const dataService = {
  async listSchools(filters = {}) {
    const { q = "", city = "", board = "", type = "", maxFee = 99, sort = "rating", status = "" } = filters;
    let schools = memoryStore.connectedToMongo
      ? await SchoolModel.find({}).lean()
      : [...memoryStore.schools];

    const query = q.trim().toLowerCase();
    schools = schools.filter((s) => {
      if (type && type !== "All" && s.type !== type) return false;
      if (city && city !== "All" && s.city.toLowerCase() !== city.toLowerCase()) return false;
      if (board && board !== "All" && !s.boards.includes(board)) return false;
      if (status && status !== "All" && s.admissionStatus !== status) return false;
      if (Number(maxFee) < 99 && (s.fees?.annualTuitionLakhs || 0) > Number(maxFee)) return false;
      if (query) {
        const haystack = [s.name, s.locality, s.city, s.tagline, ...(s.boards || []), ...(s.facilities || [])]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    if (sort === "fee_asc") {
      schools.sort((a, b) => a.fees.annualTuitionLakhs - b.fees.annualTuitionLakhs);
    } else if (sort === "fee_desc") {
      schools.sort((a, b) => b.fees.annualTuitionLakhs - a.fees.annualTuitionLakhs);
    } else if (sort === "name") {
      schools.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      schools.sort((a, b) => b.rating.overall - a.rating.overall);
    }
    return schools;
  },

  async getSchoolById(id) {
    if (memoryStore.connectedToMongo) {
      return SchoolModel.findOne({ $or: [{ _id: id }, { slug: id }] }).lean();
    }
    return memoryStore.schools.find((s) => s._id === id || s.slug === id) || null;
  },

  async findUserByEmail(email) {
    const norm = email.trim().toLowerCase();
    if (memoryStore.connectedToMongo) {
      return UserModel.findOne({ email: norm });
    }
    return memoryStore.users.find((u) => u.email === norm) || null;
  },

  async findUserById(id) {
    if (memoryStore.connectedToMongo) {
      const u = await UserModel.findById(id);
      return sanitizeUser(u);
    }
    const u = memoryStore.users.find((x) => String(x._id) === String(id));
    return sanitizeUser(u);
  },

  async createUser(payload) {
    if (memoryStore.connectedToMongo) {
      const u = await UserModel.create(payload);
      return sanitizeUser(u);
    }
    const newUser = {
      _id: `usr-${Date.now()}`,
      role: "parent",
      shortlist: [],
      childProfile: {
        childName: "",
        dob: "",
        targetClass: "Nursery",
        preferredBoard: "CBSE",
        annualBudgetLakhs: 3.5,
      },
      ...payload,
      createdAt: new Date().toISOString(),
    };
    memoryStore.users.push(newUser);
    return sanitizeUser(newUser);
  },

  async toggleShortlist(userId, schoolId) {
    if (memoryStore.connectedToMongo) {
      const user = await UserModel.findById(userId);
      if (!user) return [];
      const exists = user.shortlist.includes(schoolId);
      user.shortlist = exists
        ? user.shortlist.filter((id) => id !== schoolId)
        : [...user.shortlist, schoolId];
      await user.save();
      return user.shortlist;
    }
    const user = memoryStore.users.find((u) => String(u._id) === String(userId));
    if (!user) return [];
    const exists = user.shortlist.includes(schoolId);
    user.shortlist = exists
      ? user.shortlist.filter((id) => id !== schoolId)
      : [...user.shortlist, schoolId];
    return user.shortlist;
  },

  async updateChildProfile(userId, childProfile) {
    if (memoryStore.connectedToMongo) {
      const u = await UserModel.findByIdAndUpdate(
        userId,
        { $set: { childProfile } },
        { new: true }
      );
      return sanitizeUser(u);
    }
    const user = memoryStore.users.find((u) => String(u._id) === String(userId));
    if (!user) return null;
    user.childProfile = { ...user.childProfile, ...childProfile };
    return sanitizeUser(user);
  },

  async getReviews(schoolId) {
    if (memoryStore.connectedToMongo) {
      return ReviewModel.find({ schoolId }).sort({ createdAt: -1 }).lean();
    }
    return memoryStore.reviews
      .filter((r) => r.schoolId === schoolId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async addReview(reviewData) {
    if (memoryStore.connectedToMongo) {
      return ReviewModel.create(reviewData);
    }
    const item = {
      _id: `rev-${Date.now()}`,
      ...reviewData,
      createdAt: new Date().toISOString(),
    };
    memoryStore.reviews.unshift(item);
    return item;
  },

  async createPaymentOrder(orderData) {
    if (memoryStore.connectedToMongo) {
      return PaymentModel.create(orderData);
    }
    const item = { _id: `pay-${Date.now()}`, ...orderData, createdAt: new Date().toISOString() };
    memoryStore.payments.push(item);
    return item;
  },

  async completePaymentOrder(orderId, updateFields) {
    if (memoryStore.connectedToMongo) {
      return PaymentModel.findOneAndUpdate({ orderId }, { $set: updateFields }, { new: true }).lean();
    }
    const item = memoryStore.payments.find((p) => p.orderId === orderId);
    if (!item) return null;
    Object.assign(item, updateFields);
    return item;
  },

  async findPaymentByOrderId(orderId) {
    if (memoryStore.connectedToMongo) {
      return PaymentModel.findOne({ orderId }).lean();
    }
    return memoryStore.payments.find((p) => p.orderId === orderId) || null;
  },

  async createApplication(appData) {
    if (memoryStore.connectedToMongo) {
      return ApplicationModel.create(appData);
    }
    const item = { _id: `app-${Date.now()}`, ...appData, createdAt: new Date().toISOString() };
    memoryStore.applications.unshift(item);
    return item;
  },

  async listApplicationsByUser(userId) {
    if (memoryStore.connectedToMongo) {
      return ApplicationModel.find({ userId: String(userId) }).sort({ createdAt: -1 }).lean();
    }
    return memoryStore.applications.filter((a) => String(a.userId) === String(userId));
  },

  async advanceApplicationStage(appId, userId, schoolId, nextStatus) {
    if (memoryStore.connectedToMongo) {
      const app = await ApplicationModel.findOne({ _id: appId, userId: String(userId) });
      if (!app) return null;
      const target = app.schoolsSnapshot.find((s) => s.schoolId === schoolId);
      if (target) target.status = nextStatus;
      await app.save();
      return app;
    }
    const app = memoryStore.applications.find(
      (a) => String(a._id) === String(appId) && String(a.userId) === String(userId)
    );
    if (!app) return null;
    const target = app.schoolsSnapshot.find((s) => s.schoolId === schoolId);
    if (target) target.status = nextStatus;
    return app;
  },

  async createCounselingRequest(data) {
    if (memoryStore.connectedToMongo) {
      return CounselingModel.create(data);
    }
    const item = { _id: `cns-${Date.now()}`, ...data, status: "Scheduled", createdAt: new Date().toISOString() };
    memoryStore.counseling.unshift(item);
    return item;
  },
};
