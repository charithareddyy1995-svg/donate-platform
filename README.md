# DONATE — From Your Heart to Their Hands ❤️
> *"Take lifetime happiness from kindness."*

A full-stack, mobile-responsive hyperlocal community giving platform that bridges the gap between people with extra usable essentials (books, clothes, packed food, daily goods) and individuals or neighbors in need.

- **Live Web App:** https://donate-platform-xi.vercel.app/
- **API & Swagger Docs:** https://onrender.com


---

## 🎯 Problem & Core Workflows
Many local donation efforts fail due to lack of coordination, privacy concerns around sharing home addresses publicly, and language barriers. **DONATE** solves this with four real-world workflows:
1. **Two-Way Giving & Requesting:** Donors list usable items proactively; recipients browse existing donations or post specific requests.
2. **Community Spotter ("For a Neighbor"):** Users can post requests on behalf of nearby individuals (such as students or elderly neighbors) who lack smartphone access.
3. **Bridge-the-Gap Fulfillment:** Helpers short on funds can claim free listed items and deliver them directly to someone in need.
4. **Privacy-First Handover & Live GPS Tracking:** Exact pickup addresses and contact identifiers remain hidden on the public feed and unlock *only* after a match is confirmed, accompanied by scheduled pickup windows, donor notifications, and live GPS pin sharing.

---

## 🛠️ Tech Stack & Architecture

| Layer | Technology | Engineering Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, CSS3 | Component-driven UI, debounced search, browser history routing (`pushState`/`popstate`), and mobile-first responsive layout |
| **Backend** | Python 3.13, FastAPI, Pydantic | Layered architecture (`routers` → `services` → `models`) with strict schema validation and automatic OpenAPI docs |
| **Database** | PostgreSQL 17, SQLAlchemy 2.0 | Relational integrity (`ForeignKey`, `CheckConstraint`) and row-level concurrency control |
| **Security & Auth** | PBKDF2-SHA256, HMAC-SHA256 JWT, OTP | Salted password hashing, stateless bearer tokens, OTP login/password reset, and server-side PII stripping |
| **Localization** | Custom i18n Engine | Instant client-side switching across **English**, **తెలుగు (Telugu)**, and **हिंदी (Hindi)** |

### System Flow
```text
React + TypeScript (Responsive UI)
       │  HTTPS / REST + Bearer JWT
       ▼
FastAPI Routers (Input Validation & HTTP Status Mapping)
       │
       ▼
Service Layer (Business Rules, PII Filtering, OTP & Auth Logic)
       │  SQLAlchemy ORM + Row-Level Locking
       ▼
PostgreSQL (Users & Listings with Check/ForeignKey Constraints)
```

---

## ✨ Key Engineering Highlights (Interview Talking Points)

- **Race-Condition-Safe Claiming (`SELECT ... FOR UPDATE`):** Prevents two users from claiming the same item simultaneously at the database transaction level, cleanly returning HTTP `409 Conflict` to the second requester.
- **Strict Server-Side Privacy Boundary:** Public endpoints (`GET /listings`) strip `private_address`, `owner_email`, and `claimed_by` inside the service layer before serialization—ensuring sensitive data never leaks in browser DevTools.
- **Multi-Mode Authentication:** Supports both **Email** and normalized **+91 Phone Numbers** with salted PBKDF2 password hashing, 6-digit OTP verification, and self-service OTP password reset.
- **Real-Time Handover Coordination:** Captures browser Geolocation coordinates (`lat`/`lng`), triggers donor pickup notifications upon match, and generates one-tap Google Maps navigation links for both parties.

---

## 📂 Project Structure

```text
donate-platform/
├── backend/
│   ├── app/
│   │   ├── models/        # SQLAlchemy ORM tables & DB constraints (User, Listing)
│   │   ├── routers/       # Thin FastAPI HTTP endpoints (/auth, /listings)
│   │   ├── services/      # Core business logic, JWT/OTP auth, PII filtering
│   │   ├── config.py      # Environment configuration loader
│   │   ├── database.py    # SQLAlchemy engine & session factory
│   │   └── main.py        # FastAPI app initialization & CORS middleware
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── api/           # Centralized typed fetch wrapper & error handler
    │   ├── components/    # Reusable UI components (Navbar)
    │   ├── pages/         # HomePage, LoginPage, ListingFormPage, MyListingsPage
    │   ├── types/         # Shared TypeScript interfaces
    │   ├── i18n.ts        # English, Telugu & Hindi translation dictionary
    │   └── donate.css     # Mobile-first Soft Pastel Sage design system
    └── package.json
```

---

## 🚀 Local Setup & Running

### 1. Prerequisites
- Python 3.12+
- Node.js 20+
- PostgreSQL 16+ (with a database named `donate_db`)

### 2. Backend Setup
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```
Create a `backend/.env` file:
```env
APP_NAME=DONATE API
FRONTEND_ORIGIN=http://localhost:5173
JWT_SECRET=your-secret-key
DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/donate_db
```
Start the FastAPI server:
```bash
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser (or inspect mobile view via DevTools).

---

## 🔮 Roadmap
- [ ] Cloud object storage (Cloudinary/S3) for item photo uploads
- [ ] Alembic database schema migrations
- [ ] 4-digit handover confirmation PIN to mark pickups as `Completed`
