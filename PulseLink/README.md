# PulseLink — Blood Donation and Management System

**Tagline:** Connecting Donors. Saving Lives.

A complete full-stack web application for managing blood donors, hospitals, blood requests, inventory, and donation records.

Built as a college mini-project using **React + Vite**, **Node.js + Express**, **Sequelize**, and **MySQL**.

---

## Features

- **Role-based authentication** (Admin, Donor, Hospital) with JWT
- **Donor registration & profile** with availability toggle
- **Hospital registration** with admin verification
- **Blood request management** (create, approve, fulfill, cancel)
- **Blood inventory** tracking by blood group
- **Donation records** with proper donor / hospital / request relationships
- **Admin dashboard** with live statistics from the database
- Clean, responsive UI with Tailwind CSS
- Toast notifications and form validation

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, Vite, React Router, Axios, Tailwind CSS, Lucide React, React Hot Toast |
| Backend   | Node.js, Express.js, JWT, bcryptjs, Sequelize |
| Database  | MySQL                               |

---

## Project Structure

```
PulseLink/
├── frontend/          # React + Vite application
├── backend/           # Express API + Sequelize models
├── README.md
└── INSTALLATION.md
```

---

## Demo Accounts (after seeding)

| Role     | Email                          | Password      |
|----------|--------------------------------|---------------|
| Admin    | admin@pulselink.com            | Admin@123     |
| Donor    | rahul.donor@example.com        | Donor@123     |
| Hospital | apollo.hospital@example.com    | Hospital@123  |

---

## Quick Start

See **[INSTALLATION.md](INSTALLATION.md)** for detailed step-by-step instructions.

### Summary

1. Create MySQL database `pulselink`
2. Configure `backend/.env`
3. Install backend & frontend dependencies
4. Run seed script
5. Start backend (`npm start`) and frontend (`npm run dev`)
6. Open http://localhost:5173

---

## Brand Colours

- **Teal:** `#0F766E` — Primary
- **Amber:** `#F59E0B` — Accent / CTAs
- **Mint:** `#ECFDF5` — Backgrounds

---

## License

This project is created for educational / academic demonstration purposes.
