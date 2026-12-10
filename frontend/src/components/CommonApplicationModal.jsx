import React, { useState, useEffect } from "react";
import { X, CreditCard, Smartphone, Landmark, CheckCircle2, ShieldCheck, Trash2, Printer } from "lucide-react";
import { api } from "../api/client";

export default function CommonApplicationModal({
  open,
  onClose,
  selectedSchools,
  onRemoveSchool,
  onClearCart,
  user,
  onRequireAuth,
  onApplicationSubmitted,
}) {
  const [step, setStep] = useState(1);
  const [method, setMethod] = useState("UPI");
  const [upiId, setUpiId] = useState("parent@okaxis");
  const [orderInfo, setOrderInfo] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [student, setStudent] = useState({
    studentName: "",
    dob: "2008-05-10",
    gender: "Prefer not to say",
    targetGrade: "FYJC (11th)",
    previousSchool: "",
  });
  const [parent, setParent] = useState({
    guardianName: "",
    email: "",
    phone: "",
    address: "",
    city: "Vile Parle",
  });

  useEffect(() => {
    if (user) {
      setParent((p) => ({
        ...p,
        guardianName: p.guardianName || user.name || "",
        email: p.email || user.email || "",
        phone: p.phone || user.phone || "",
        city: p.city || user.city || "Delhi",
      }));
      if (user.childProfile?.childName) {
        setStudent((s) => ({
          ...s,
          studentName: s.studentName || user.childProfile.childName,
          dob: user.childProfile.dob || s.dob,
          targetGrade: user.childProfile.targetClass || s.targetGrade,
        }));
      }
    }
  }, [user, open]);

  if (!open) return null;

  const subtotal = selectedSchools.reduce((sum, s) => sum + (s.fees?.applicationFee || 1000), 0);
  const convenienceFee = selectedSchools.length >= 2 ? 0 : selectedSchools.length === 1 ? 99 : 0;
  const totalAmount = subtotal + convenienceFee;

  async function proceedToGateway(e) {
    e.preventDefault();
    setError("");
    if (!user) {
      onRequireAuth();
      return;
    }
    if (selectedSchools.length === 0) {
      setError("Please add at least one school to your Common Application Form.");
      return;
    }
    setLoading(true);
    try {
      const order = await api.createPaymentOrder({
        schoolIds: selectedSchools.map((s) => s._id),
        method,
      });
      setOrderInfo(order);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function completeGatewayPayment() {
    setError("");
    setLoading(true);
    try {
      const result = await api.verifyPayment({
        orderId: orderInfo.orderId,
        method,
        studentDetails: student,
        parentDetails: parent,
        simulateSandbox: true,
      });
      setReceipt(result);
      setStep(3);
      onClearCart();
      onApplicationSubmitted(result.application);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function resetAndClose() {
    setStep(1);
    setOrderInfo(null);
    setReceipt(null);
    setError("");
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && resetAndClose()}
    >
      <div className="bg-white dark:bg-[#101e33] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-slate-200 dark:border-slate-700 shadow-2xl text-slate-900 dark:text-slate-100">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0f2847] dark:text-white">
              {step === 1 && "Common Application Form (CAF)"}
              {step === 2 && "EduCompass Secure Payment Gateway"}
              {step === 3 && "Application & Payment Confirmed"}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {step === 1 && "Fill student details once — apply to multiple colleges in one checkout"}
              {step === 2 && `Order ${orderInfo?.orderId} · HMAC-SHA256 Verified Sandbox`}
              {step === 3 && `Receipt #${receipt?.receiptNumber}`}
            </p>
          </div>
          <button onClick={resetAndClose} className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
              {error}
            </div>
          )}

          {step === 1 && (
            <form onSubmit={proceedToGateway} className="space-y-5">
              {/* Selected Schools Cart */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/80 dark:bg-slate-800/40">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Selected Schools ({selectedSchools.length})
                  </span>
                  {selectedSchools.length >= 2 && (
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      Bundle Perk: ₹99 Platform Fee Waived!
                    </span>
                  )}
                </div>

                {selectedSchools.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">
                    Your CAF cart is empty. Click “Apply” on any school card to add it here.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedSchools.map((s) => (
                      <div key={s._id} className="flex items-center justify-between text-xs bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/70 dark:border-slate-700/70">
                        <div>
                          <div className="font-bold">{s.name}</div>
                          <div className="text-slate-500">{s.city}</div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold">₹{(s.fees?.applicationFee || 1000).toLocaleString("en-IN")}</span>
                          <button
                            type="button"
                            onClick={() => onRemoveSchool(s._id)}
                            className="text-slate-400 hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Student Details */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold block mb-1">Student Full Name *</label>
                  <input
                    required
                    value={student.studentName}
                    onChange={(e) => setStudent({ ...student, studentName: e.target.value })}
                    placeholder="e.g. Riya Mehta"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Date of Birth *</label>
                  <input
                    type="date"
                    required
                    value={student.dob}
                    onChange={(e) => setStudent({ ...student, dob: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Applying For Program / Stream *</label>
                  <select
                    value={student.targetGrade}
                    onChange={(e) => setStudent({ ...student, targetGrade: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    {[
                      "FYJC (11th)",
                      "B.Com / BAF / BMS",
                      "B.Sc / B.Sc IT / CS",
                      "B.A. / BAMMC",
                      "B.Tech / B.E.",
                      "MBA / M.Sc / M.Com",
                    ].map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Guardian Phone *</label>
                  <input
                    required
                    value={parent.phone}
                    onChange={(e) => setParent({ ...parent, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Guardian Name *</label>
                  <input
                    required
                    value={parent.guardianName}
                    onChange={(e) => setParent({ ...parent, guardianName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Guardian Email *</label>
                  <input
                    type="email"
                    required
                    value={parent.email}
                    onChange={(e) => setParent({ ...parent, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold block mb-1">Residential Address *</label>
                  <input
                    required
                    value={parent.address}
                    onChange={(e) => setParent({ ...parent, address: e.target.value })}
                    placeholder="House no, locality, PIN code"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-xs text-slate-500">Total Payable</div>
                  <div className="text-xl font-extrabold">₹{totalAmount.toLocaleString("en-IN")}</div>
                </div>
                <button
                  type="submit"
                  disabled={loading || selectedSchools.length === 0}
                  className="px-6 py-3 rounded-xl bg-[#153b6e] hover:bg-[#0f2847] text-white font-bold text-sm disabled:opacity-50 cursor-pointer"
                >
                  {loading ? "Creating Order..." : user ? "Proceed to Payment Gateway" : "Sign In to Pay"}
                </button>
              </div>
            </form>
          )}

          {step === 2 && orderInfo && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between">
                <div>
                  <div className="text-xs text-indigo-700 dark:text-indigo-300 font-semibold">
                    EduCompass Razorpay Sandbox Checkout
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    ₹{orderInfo.amount.toLocaleString("en-IN")}
                  </div>
                </div>
                <ShieldCheck className="w-8 h-8 text-emerald-600" />
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "UPI", label: "UPI / QR", icon: Smartphone },
                  { id: "Card", label: "Credit / Debit", icon: CreditCard },
                  { id: "NetBanking", label: "NetBanking", icon: Landmark },
                ].map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMethod(opt.id)}
                      className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 cursor-pointer ${
                        method === opt.id
                          ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                          : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {method === "UPI" && (
                <div>
                  <label className="text-xs font-semibold block mb-1">Enter UPI ID (Test Mode)</label>
                  <input
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
              )}
              {method === "Card" && (
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <input
                    defaultValue="4111 •••• •••• 1111"
                    className="col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                  <input
                    defaultValue="12/29"
                    className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                  <input
                    defaultValue="123"
                    className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={completeGatewayPayment}
                  disabled={loading}
                  className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
                >
                  {loading ? "Verifying HMAC Signature..." : `Pay ₹${orderInfo.amount.toLocaleString("en-IN")} Now`}
                </button>
              </div>
            </div>
          )}

          {step === 3 && receipt && (
            <div className="space-y-4 text-center py-2">
              <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
              <div>
                <h3 className="text-xl font-extrabold">Common Application Submitted!</h3>
                <p className="text-xs text-slate-500 mt-1">
                  CAF ID: <strong>{receipt.application?.applicationNumber}</strong> · Payment ID:{" "}
                  <strong>{receipt.payment?.paymentId}</strong>
                </p>
              </div>

              <div className="text-left p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Student</span>
                  <strong>{receipt.application?.studentDetails?.studentName} ({receipt.application?.studentDetails?.targetGrade})</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Method</span>
                  <strong>{receipt.payment?.method} · Captured</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Paid</span>
                  <strong>₹{receipt.application?.totalAmount?.toLocaleString("en-IN")}</strong>
                </div>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Print Receipt
                </button>
                <button
                  onClick={resetAndClose}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                >
                  Track in Admissions Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
