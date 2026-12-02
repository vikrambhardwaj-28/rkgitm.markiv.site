# RKGITM ERP — MongoDB / MongoDB Atlas Cloud Setup Guide

Aapka RKGITM Clone Website & ERP ab **MongoDB (`mongodb` official Node.js driver)** ke saath poori tarah ready hai!

---

## Step 1: Apna MongoDB Atlas Connection String Copy Karein
1. [cloud.mongodb.com](https://cloud.mongodb.com) (MongoDB Atlas) par apne cluster me **Connect -> Drivers -> Node.js** kholein.
2. Connection string copy karein (kuch aisa dikhega):
   ```env
   mongodb+srv://YOUR_USER:YOUR_PASS@cluster0.xxxxx.mongodb.net/rkgitm_erp?retryWrites=true&w=majority
   ```
3. Atlas **Network Access** me apna IP address (ya testing ke liye `0.0.0.0/0`) allow karein.

---

## Step 2: `server/.env` File Banayein
1. `server/.env.example` ko copy karke `server/.env` banayein:
   ```bash
   cp server/.env.example server/.env
   ```
2. `server/.env` me apna MongoDB URI paste karein:
   ```env
   PORT=3000
   DB_DIALECT=mongodb
   MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_PASS@cluster0.xxxxx.mongodb.net/rkgitm_erp?retryWrites=true&w=majority
   MONGODB_DB_NAME=rkgitm_erp
   ```

*(Server startup par MongoDB me `faculties`, `admins`, `students`, `notices`, aur `enquiries` collections + indexes khud create ho jaate hain aur initial demo accounts automatically seed ho jaate hain.)*

---

## Step 3: Server Start Karein

```bash
cd /Users/vikrambhardwaj/.gemini/antigravity/scratch/rkgitm-clone/server
npm install
npm start
```

Console me dikhna chahiye:
`RKGITM Website & ERP Server running at http://localhost:3000 [DB Dialect: mongodb]`

Browser me open karein:
- Main Website: `http://localhost:3000/index.html`
- RKGITM ERP Portal: `http://localhost:3000/erp.html` (Badge me `Cloud MongoDB Connected` dikhega)
- Database Health Check: `http://localhost:3000/api/health`

---

## Default Demo Accounts (Password: `password123`)
- **Student:** `2403330100042` (Vikram Singh, B.Tech CSE 3rd Year Sec A)
- **Faculty:** `FAC-CSE-001` (Mr. Anil Kr Gankotiya, HOD - CSE)
- **Admin:** `ADM-RKGITM-333` (Prof. Rakesh Goel / Exam Cell)
