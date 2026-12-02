# RKGITM Ghaziabad — Website Clone & Cloud Academic ERP

Official-style clone of **Raj Kumar Goel Institute of Technology & Management (RKGITM, College Code: 333)** with a full **Student, Faculty & Admin ERP Portal** backed by **MongoDB Atlas** (with automatic SQLite/PostgreSQL/MySQL fallback).

## Features
- **College Pages (Separate HTML + CSS per page):**
  - `index.html` (`home.css`) — Homepage with hero slider, ticker, quick cards, About, B.Tech, Fee summary, Faculty preview, Recruiters, Enquiry form
  - `about-rkgitm.html` (`about-rkgitm.css`)
  - `b-tech.html` (`b-tech.css`)
  - `courses.html` (`courses.css`)
  - `faculty.html` (`faculty.css`) — All 44 faculty members with department filters & search
  - `fee-structure.html` (`fee-structure.css`) — 2026-27 Academic, Old Batch & Hostel fee tables + PNB bank details
  - `contact.html` (`contact.css`) — Contact info & RKGITM Enquiry Form saved to database
- **RKGITM ERP (`erp.html` / `erp.css`):**
  - **Faculty Registration & Login:** Create new Faculty Employee ID & Password, add/edit student profiles, update Attendance and Sessional 1 / Sessional 2 / PUT / TA marks Roll-No., Section & Year-wise, and publish notices.
  - **Student Registration & Login:** Create Student ID with AKTU Roll No. and view strictly personal Attendance, Marks, Timetable, Fee & Hostel Ledger, and Notices.

## Deploy on Render

1. Push this repository to GitHub.
2. On [render.com](https://render.com), click **New + -> Web Service** (or **Blueprint** using `render.yaml`) and select your GitHub repo.
3. Render settings (auto-configured by `package.json` & `render.yaml`):
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add Environment Variables in Render:
   - `DB_DIALECT` = `mongodb`
   - `MONGODB_DB_NAME` = `rkgitm_erp`
   - `MONGODB_URI` = `your MongoDB Atlas connection string`
   - `TOKEN_SECRET` = `any random secret string`
5. Deploy! Visit `/erp.html` and `/api/health`.
