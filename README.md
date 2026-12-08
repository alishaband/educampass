# EduCompass — AI-Powered School Discovery, Matchmaker & Unified Admissions Platform

An original, full-stack school discovery and Common Application Form (CAF) platform inspired by Ezyschooling, upgraded with an **Explainable Python ML Matchmaker**, **Nova AI Conversational Chatbox**, **Admission Points & Readiness Calculator**, and **Unified Payment Gateway Checkout**.

## Tech Stack

| Layer | Technology | Implementation |
|---|---|---|
| **Frontend** | React.js (Vite) | `frontend/src/` modular components & views |
| **UI** | HTML5, CSS3, JavaScript (JSX) | Semantic UI, light/dark editorial theme |
| **Styling** | Tailwind CSS v4 | `@tailwindcss/vite` + responsive utilities |
| **Backend** | Node.js + Express.js | `backend/src/` REST API with Helmet, CORS, Morgan |
| **Database** | MongoDB (Mongoose) | `backend/src/models/Schemas.js` (+ resilient in-memory fallback) |
| **Authentication** | JWT + Secure HTTP-Only Cookies | `bcryptjs` hashing + `jsonwebtoken` (`backend/src/middleware/auth.js`) |
| **APIs** | REST API | `/api/schools`, `/api/auth`, `/api/ai`, `/api/payments`, `/api/applications`, `/api/counseling` |
| **AI Recommendations** | Python + Machine Learning | `ai-service/ml_engine.py` (FastAPI + `scikit-learn` TF-IDF & cosine similarity) |
| **Payment** | Payment Gateway Integration | Razorpay-compatible Order + HMAC-SHA256 Signature Verification + Sandbox UI |
| **Hosting** | Vercel | `vercel.json`, `api/index.js`, `api/ml.py` |
| **Version Control** | Git + GitHub | `.gitignore` + clean repo structure |

## Unique Features

1. **Nova AI Chatbox & Explainable ML Fit Studio**: Parses natural-language queries (e.g., *"CBSE schools in Delhi under ₹2.5L with robotics"*) via TF-IDF + multi-factor feature scoring and explains every match percentage across Budget, Board, Location, Facilities, and Parent Ratings.
2. **Admission Points & Readiness Calculator**: Interactive per-school calculator estimating neighborhood distance, sibling, alumni, and first-child admission points.
3. **Common Application Form (CAF) + Multi-School Bundle Checkout**: Fill student details once, apply to multiple schools, get ₹99 convenience fee waived on 2+ schools, pay via UPI/Card/NetBanking sandbox checkout, and print receipts.
4. **Live Admissions Tracker**: Track every school from `Payment Verified` → `Docs Under Review` → `Interaction Scheduled` → `Offer Received`.

## Local Development

```bash
# 1. Install Node dependencies
npm run install:all

# 2. (Optional) Start Python ML microservice
cd ai-service
pip install -r requirements.txt
uvicorn app:app --reload --port 8000

# 3. Start Express Backend (http://localhost:5000)
npm run dev:backend

# 4. Start React Frontend (http://localhost:5173)
npm run dev:frontend
```

> **Demo Parent Account:** `parent@educompass.in` / `Parent@123` (1-click sign-in inside the Sign In modal).

## Deploying to Vercel + GitHub

```bash
git init
git add .
git commit -m "Initial commit: EduCompass full-stack AI school discovery platform"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

Import the GitHub repository in **Vercel**, set `MONGODB_URI`, `JWT_SECRET`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET` in Vercel Environment Variables, and deploy (`vercel.json` routes `/api/ml/*` to Python and `/api/*` to Express).
