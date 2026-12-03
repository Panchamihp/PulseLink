# PulseLink — Installation Guide

Follow these steps carefully. Estimated setup time: 15–30 minutes (assuming software is already installed).

---

## 1. Prerequisites

Install the following if not already present:

- **Node.js** v18 or higher → https://nodejs.org
- **MySQL** 8.x (or 5.7+) → https://dev.mysql.com/downloads/
- **MySQL Workbench** or any MySQL client (optional but recommended)
- A code editor (VS Code recommended)

Verify installations:

```bash
node -v
npm -v
mysql --version
```

---

## 2. Extract the Project

Extract `PulseLink_Complete_Project.zip` to a folder of your choice, for example:

```
C:\Projects\PulseLink
```

or

```
~/Projects/PulseLink
```

You should see:

```
PulseLink/
├── frontend/
├── backend/
├── README.md
└── INSTALLATION.md
```

---

## 3. Create the MySQL Database

Open MySQL command line or Workbench and run:

```sql
CREATE DATABASE pulselink CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

You can leave the database empty — the application will create tables automatically.

---

## 4. Configure Backend Environment

```bash
cd backend
```

Copy the example environment file:

```bash
# Windows
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Open `.env` in a text editor and set your MySQL credentials:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_NAME=pulselink
DB_USER=root
DB_PASSWORD=your_mysql_password

JWT_SECRET=pulselink_super_secret_jwt_key_change_this_in_production_2024
JWT_EXPIRES_IN=7d

FRONTEND_URL=http://localhost:5173
```

**Important:** Replace `your_mysql_password` with your actual MySQL root password.  
If MySQL has no password, leave it empty: `DB_PASSWORD=`

---

## 5. Install Backend Dependencies

```bash
cd backend
npm install
```

---

## 6. Install Frontend Dependencies

Open a **new terminal**:

```bash
cd frontend
npm install
```

---

## 7. Seed Sample Data (Recommended)

From the `backend` folder:

```bash
npm run seed
```

This creates:

- 1 Admin account
- 4 Donor accounts
- 3 Hospital accounts
- Sample blood requests, inventory, and donations

If you see "Seed data already exists", the data is already present.

---

## 8. Start the Backend

```bash
cd backend
npm start
```

You should see:

```
✅ Database connection established successfully.
✅ Database models synchronized.
🚀 PulseLink Backend running on http://localhost:5000
```

Leave this terminal running.

---

## 9. Start the Frontend

In a **new terminal**:

```bash
cd frontend
npm run dev
```

You should see something like:

```
  VITE v5.x.x  ready in xxx ms
  ➜  Local:   http://localhost:5173/
```

---

## 10. Open the Application

Open your browser and go to:

**http://localhost:5173**

---

## 11. Demo Login Credentials

| Role     | Email                          | Password      |
|----------|--------------------------------|---------------|
| Admin    | admin@pulselink.com            | Admin@123     |
| Donor    | rahul.donor@example.com        | Donor@123     |
| Hospital | apollo.hospital@example.com    | Hospital@123  |

After login you will be redirected to the correct dashboard based on role.

---

## Common Errors & Solutions

### "Unable to connect to the database"

- Check that MySQL is running.
- Verify `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in `.env`.
- Make sure the `pulselink` database exists.

### "Access denied for user 'root'@'localhost'"

- Incorrect MySQL password in `.env`.
- Try resetting the MySQL root password or using another MySQL user.

### Frontend cannot reach API (CORS / Network Error)

- Ensure backend is running on port 5000.
- Check `FRONTEND_URL` in backend `.env` matches `http://localhost:5173`.

### Port already in use

- Backend: change `PORT=5001` in `.env` and restart.
- Frontend: Vite will automatically offer the next available port.

### Seed script fails with duplicate entry

- Seed is designed to run only once. If needed, drop all tables or recreate the database:

```sql
DROP DATABASE pulselink;
CREATE DATABASE pulselink CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Then run `npm run seed` again.

---

## Project Evaluation Tips

1. Login as **Admin** → show dashboard statistics, verify a hospital, update request status.
2. Login as **Hospital** → create a blood request, view inventory.
3. Login as **Donor** → toggle availability, view donation history.
4. Show the landing page, registration forms, and responsive layout.

---

## Stopping the Application

- Press `Ctrl + C` in both the backend and frontend terminals.

Happy demonstrating!
