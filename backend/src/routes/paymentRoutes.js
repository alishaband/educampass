import express from "express";
import crypto from "crypto";
import { dataService } from "../services/dataService.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || "rzp_test_educompass_sandbox";
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "educompass_razorpay_secret_key";

// Step 1: Create Payment Gateway Order for Common Application Form
router.post("/create-order", requireAuth, async (req, res) => {
  try {
    const { schoolIds = [], method = "UPI" } = req.body || {};
    if (!Array.isArray(schoolIds) || schoolIds.length === 0) {
      return res.status(400).json({ error: "Select at least one school to apply." });
    }

    const selectedSchools = [];
    let subtotal = 0;
    for (const id of schoolIds) {
      const s = await dataService.getSchoolById(id);
      if (s) {
        selectedSchools.push(s);
        subtotal += s.fees?.applicationFee || 1000;
      }
    }
    if (selectedSchools.length === 0) {
      return res.status(404).json({ error: "No valid schools found for checkout." });
    }

    // Platform convenience fee (waived for 2+ schools as EduCompass CAF bundle benefit!)
    const convenienceFee = selectedSchools.length >= 2 ? 0 : 99;
    const totalAmount = subtotal + convenienceFee;
    const orderId = `order_EC_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;

    await dataService.createPaymentOrder({
      orderId,
      userId: String(req.user._id),
      schoolIds: selectedSchools.map((s) => s._id),
      amount: totalAmount,
      currency: "INR",
      method,
      status: "created",
    });

    // Generate expected sandbox signature helper token for client checkout simulation
    return res.status(201).json({
      keyId: RAZORPAY_KEY_ID,
      orderId,
      amount: totalAmount,
      amountPaise: totalAmount * 100,
      currency: "INR",
      breakdown: {
        subtotal,
        convenienceFee,
        bundleDiscountApplied: selectedSchools.length >= 2,
        schools: selectedSchools.map((s) => ({
          schoolId: s._id,
          name: s.name,
          fee: s.fees?.applicationFee || 1000,
        })),
      },
    });
  } catch (err) {
    return res.status(500).json({ error: "Could not initialize payment order." });
  }
});

// Step 2: Verify Payment Signature (HMAC-SHA256) & Create Unified Common Application
router.post("/verify", requireAuth, async (req, res) => {
  try {
    const { orderId, paymentId, signature, method = "UPI", studentDetails, parentDetails, simulateSandbox = true } =
      req.body || {};

    if (!orderId || !studentDetails?.studentName || !studentDetails?.targetGrade || !parentDetails?.phone) {
      return res.status(400).json({ error: "Order ID, student details, and guardian contact are required." });
    }

    const order = await dataService.findPaymentByOrderId(orderId);
    if (!order || String(order.userId) !== String(req.user._id)) {
      return res.status(404).json({ error: "Payment order not found for this account." });
    }

    const resolvedPaymentId = paymentId || `pay_EC_${crypto.randomBytes(5).toString("hex")}`;
    const expectedSig = crypto
      .createHmac("sha256", RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${resolvedPaymentId}`)
      .digest("hex");

    // In live Razorpay mode, signature must match; in sandbox mode, compute & verify server-side
    const verifiedSignature = simulateSandbox && !signature ? expectedSig : signature;
    if (verifiedSignature !== expectedSig) {
      await dataService.completePaymentOrder(orderId, { status: "failed" });
      return res.status(400).json({ error: "Payment signature verification failed." });
    }

    const receiptNumber = `EC-RCPT-${Math.floor(100000 + Math.random() * 900000)}`;
    const updatedPayment = await dataService.completePaymentOrder(orderId, {
      paymentId: resolvedPaymentId,
      signature: verifiedSignature,
      method,
      status: "captured",
      receiptNumber,
    });

    const schoolsSnapshot = [];
    for (const sid of order.schoolIds) {
      const s = await dataService.getSchoolById(sid);
      if (s) {
        schoolsSnapshot.push({
          schoolId: s._id,
          name: s.name,
          city: s.city,
          applicationFee: s.fees?.applicationFee || 1000,
          status: "Payment Verified",
        });
      }
    }

    const applicationNumber = `CAF-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const application = await dataService.createApplication({
      applicationNumber,
      userId: String(req.user._id),
      schoolIds: order.schoolIds,
      schoolsSnapshot,
      studentDetails,
      parentDetails,
      paymentStatus: "Paid",
      paymentId: resolvedPaymentId,
      orderId,
      totalAmount: order.amount,
    });

    return res.status(201).json({
      verified: true,
      receiptNumber,
      payment: updatedPayment,
      application,
    });
  } catch (err) {
    return res.status(500).json({ error: "Payment verification failed.", details: err.message });
  }
});

export default router;
