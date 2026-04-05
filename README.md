# 🏥 Clinic Management System (CMS)

A full-stack web application to simplify **patient and appointment management** in clinics.  
Built with **React + Vite** on the frontend and **Node.js + Express + MySQL** on the backend.

---

## 📌 Project Goal

> Reduce manual work and improve efficiency in clinics by digitizing patient records, doctor management, and appointment booking into one clean dashboard.

---

## 🧰 Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 18, Vite, CSS (custom)      |
| Backend    | Node.js, Express.js               |
| Database   | MySQL 8.0                         |
| API Style  | REST API (JSON)                   |
| Dev Tool   | Nodemon (auto-restart)            |
| Font       | Plus Jakarta Sans (Google Fonts)  |

---

## 📁 Project Structure

```
cms/                              ← Root folder (React frontend lives here)
│
├── src/                          ← All React source files
│   ├── pages/
│   │   ├── Dashboard.jsx         ← Stats overview + recent appointments
│   │   ├── Patients.jsx          ← Add / Edit / Delete patients
│   │   ├── Appointments.jsx      ← Book / Update / Cancel appointments
│   │   ├── Doctors.jsx           ← Manage doctors (card layout)
│   │   └── Records.jsx           ← Medical records management
│   ├── services/
│   │   └── api.js                ← All fetch() calls to the backend API
│   ├── App.jsx                   ← Root component with sidebar navigation
│   ├── main.jsx                  ← React entry point
│   └── index.css                 ← Global styles, animations, fonts
│
├── backend/                      ← All Node.js / Express backend files
│   ├── config/
│   │   └── db.js                 ← MySQL connection pool (uses .env)
│   ├── routes/
│   │   ├── patientRoutes.js      ← CRUD routes for /api/patients
│   │   ├── doctorRoutes.js       ← CRUD routes for /api/doctors
│   │   ├── appointmentRoutes.js  ← CRUD routes for /api/appointments
│   │   └── recordRoutes.js       ← CRUD routes for /api/records
│   ├── .env                      ← DB credentials (never commit this!)
│   ├── server.js                 ← Main Express server entry point
│   └── package.json              ← Backend dependencies
│
├── database.sql                  ← Full MySQL schema + seed data
├── index.html                    ← Vite HTML entry
├── vite.config.js                ← Vite configuration
└── package.json                  ← Frontend dependencies
```

---

## ⚙️ Prerequisites

Make sure these are installed on your computer before starting:

| Tool       | Version Used | Check Command     |
|------------|--------------|-------------------|
| Node.js    | v24.11.1     | `node -v`         |
| npm        | v11.6.4      | `npm -v`          |
| MySQL      | v8.0.44      | `mysql --version` |

---

## 🗄️ Database Setup (Do This First)

### Step 1 — Open MySQL
```bash
mysql -u root -p
```
Enter your MySQL password when prompted.

### Step 2 — Create the database
```sql
CREATE DATABASE clinic_db;
USE clinic_db;
```

### Step 3 — Create all 4 tables

**Patients table:**
```sql
CREATE TABLE patients (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  first_name  VARCHAR(100) NOT NULL,
  last_name   VARCHAR(100) NOT NULL,
  email       VARCHAR(150) UNIQUE,
  phone       VARCHAR(20),
  dob         DATE,
  gender      ENUM('male','female','other'),
  blood_group VARCHAR(5),
  address     TEXT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**Doctors table:**
```sql
CREATE TABLE doctors (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  first_name     VARCHAR(100) NOT NULL,
  last_name      VARCHAR(100) NOT NULL,
  specialization VARCHAR(150),
  email          VARCHAR(150) UNIQUE,
  phone          VARCHAR(20),
  available_days VARCHAR(100),
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Appointments table:**
```sql
CREATE TABLE appointments (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  patient_id       INT NOT NULL,
  doctor_id        INT NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  reason           TEXT,
  status           ENUM('scheduled','completed','cancelled') DEFAULT 'scheduled',
  notes            TEXT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id)  REFERENCES doctors(id)  ON DELETE CASCADE
);
```

**Medical records table:**
```sql
CREATE TABLE medical_records (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  patient_id     INT NOT NULL,
  appointment_id INT,
  diagnosis      TEXT,
  prescription   TEXT,
  test_results   TEXT,
  record_date    DATE NOT NULL,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id)     REFERENCES patients(id)     ON DELETE CASCADE,
  FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
);
```

### Step 4 — Verify tables
```sql
SHOW TABLES;
```
You should see: `appointments`, `doctors`, `medical_records`, `patients`

### Step 5 — Insert sample data
```sql
-- Doctors
INSERT INTO doctors (first_name, last_name, specialization, email, phone, available_days) VALUES
('Anil',   'Sharma',  'General Physician', 'anil.sharma@clinic.com',  '9800000001', 'Mon,Tue,Wed,Thu,Fri'),
('Priya',  'Mehta',   'Cardiologist',      'priya.mehta@clinic.com',  '9800000002', 'Mon,Wed,Fri'),
('Rohan',  'Verma',   'Orthopedic',        'rohan.verma@clinic.com',  '9800000003', 'Tue,Thu,Sat'),
('Sneha',  'Iyer',    'Pediatrician',      'sneha.iyer@clinic.com',   '9800000004', 'Mon,Tue,Thu,Fri'),
('Vikram', 'Nair',    'Dermatologist',     'vikram.nair@clinic.com',  '9800000005', 'Wed,Thu,Fri,Sat');

-- Patients
INSERT INTO patients (first_name, last_name, email, phone, dob, gender, blood_group, address) VALUES
('Rahul',  'Gupta',  'rahul.gupta@email.com',  '9700000001', '1990-05-14', 'male',   'B+',  'Mumbai, Maharashtra'),
('Anita',  'Singh',  'anita.singh@email.com',  '9700000002', '1985-11-22', 'female', 'O+',  'Pune, Maharashtra'),
('Kiran',  'Patel',  'kiran.patel@email.com',  '9700000003', '2000-03-08', 'male',   'A+',  'Thane, Maharashtra'),
('Pooja',  'Desai',  'pooja.desai@email.com',  '9700000004', '1995-07-30', 'female', 'AB-', 'Nashik, Maharashtra'),
('Suresh', 'Kumar',  'suresh.kumar@email.com', '9700000005', '1978-01-19', 'male',   'A-',  'Nagpur, Maharashtra');

-- Appointments
INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES
(1, 1, CURDATE(),                          '10:00:00', 'Routine checkup',      'scheduled'),
(2, 2, CURDATE(),                          '11:30:00', 'Chest pain follow-up', 'scheduled'),
(3, 3, DATE_ADD(CURDATE(),INTERVAL 1 DAY), '09:00:00', 'Knee pain',            'scheduled'),
(4, 4, DATE_ADD(CURDATE(),INTERVAL 2 DAY), '14:00:00', 'Child fever',          'scheduled'),
(5, 1, DATE_SUB(CURDATE(),INTERVAL 3 DAY), '10:30:00', 'Headache',             'completed');

-- Medical Record
INSERT INTO medical_records (patient_id, appointment_id, diagnosis, prescription, record_date) VALUES
(5, 5, 'Tension headache', 'Ibuprofen 400mg twice daily for 3 days', DATE_SUB(CURDATE(), INTERVAL 3 DAY));
```

### Step 6 — Exit MySQL
```sql
exit
```

---

## 🚀 Running the Project

You need **2 terminals open at the same time.**

### Terminal 1 — Start the Backend

```bash
cd C:\Users\sjha6\cms\backend
npm run dev
```

**Expected output:**
```
🚀 Clinic API running at http://localhost:5000
✅ MySQL connected successfully
```

### Terminal 2 — Start the Frontend

```bash
cd C:\Users\sjha6\cms
npm run dev
```

**Expected output:**
```
VITE v5.x.x  ready in Xms
➜  Local:   http://localhost:5173/
```

### Open in Browser

```
http://localhost:5173
```

---

## 🔗 All API Endpoints

Base URL: `http://localhost:5000/api`

### Health & Stats
| Method | Endpoint       | Description              |
|--------|----------------|--------------------------|
| GET    | `/health`      | Check if server is alive |
| GET    | `/stats`       | Dashboard counts         |

### Patients `/api/patients`
| Method | Endpoint         | Description          |
|--------|------------------|----------------------|
| GET    | `/`              | Get all patients     |
| GET    | `/:id`           | Get one patient      |
| POST   | `/`              | Create new patient   |
| PUT    | `/:id`           | Update patient       |
| DELETE | `/:id`           | Delete patient       |

### Doctors `/api/doctors`
| Method | Endpoint         | Description        |
|--------|------------------|--------------------|
| GET    | `/`              | Get all doctors    |
| GET    | `/:id`           | Get one doctor     |
| POST   | `/`              | Add new doctor     |
| PUT    | `/:id`           | Update doctor      |
| DELETE | `/:id`           | Delete doctor      |

### Appointments `/api/appointments`
| Method | Endpoint           | Description              |
|--------|--------------------|--------------------------|
| GET    | `/`                | Get all appointments     |
| GET    | `/:id`             | Get one appointment      |
| POST   | `/`                | Book new appointment     |
| PUT    | `/:id`             | Update appointment       |
| PATCH  | `/:id/status`      | Update status only       |
| DELETE | `/:id`             | Delete appointment       |

### Medical Records `/api/records`
| Method | Endpoint               | Description              |
|--------|------------------------|--------------------------|
| GET    | `/`                    | Get all records          |
| GET    | `/patient/:patientId`  | Records for one patient  |
| POST   | `/`                    | Create new record        |
| PUT    | `/:id`                 | Update record            |
| DELETE | `/:id`                 | Delete record            |

---

## 🌟 Features

| Page         | What You Can Do                                                  |
|--------------|------------------------------------------------------------------|
| Dashboard    | See total patients, scheduled appointments, doctors, records     |
| Patients     | Add new patients, edit details, delete, search by name or email  |
| Appointments | Book appointments, change status (scheduled/completed/cancelled) |
| Doctors      | Add doctors, view specialization and available days as cards     |
| Records      | Add diagnosis, prescription, test results per patient            |

---

## 🎨 UI Features

- Dark gradient sidebar with custom SVG logo
- Colorful stat cards with live data
- Avatar initials auto-generated from patient/doctor names
- Blood group colored badges
- Skeleton loading animations while data loads
- Smooth page transitions (fadeSlideIn)
- Hover effects on all buttons, rows and cards
- Filter tabs on appointments (All / Scheduled / Completed / Cancelled)
- Search bar on Patients and Records pages
- Responsive form inputs with teal focus highlight

---

## 🔧 Backend `.env` File

Located at `backend/.env` — never commit this to GitHub.

```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=clinic_db
```

> ⚠️ Replace `your_mysql_password_here` with your actual MySQL root password.

---

## 📦 Installing Dependencies (Fresh Setup)

If you clone this project on a new machine:

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd ..
npm install
```

---

## 🛠️ Common Commands

| Command                        | What it does                        |
|-------------------------------|-------------------------------------|
| `npm run dev` (backend)       | Start backend with auto-restart     |
| `npm start` (backend)         | Start backend without auto-restart  |
| `npm run dev` (frontend root) | Start React frontend with Vite      |
| `npm run build` (frontend)    | Build frontend for production       |
| `mysql -u root -p`            | Open MySQL terminal                 |
| `SHOW TABLES;`                | Show all tables in MySQL            |
| `SELECT * FROM patients;`     | View all patient records            |

---

## 🐛 Troubleshooting

| Problem                              | Solution                                                        |
|--------------------------------------|-----------------------------------------------------------------|
| `MySQL connection failed`            | Check `.env` password matches your MySQL root password          |
| `Port 5000 already in use`          | Change `PORT=5001` in `.env` and update `api.js` BASE_URL       |
| `Cannot find module`                 | Run `npm install` inside the `backend` folder                   |
| `CORS error` in browser             | Make sure backend is running on port 5000                       |
| `White screen` in browser           | Check frontend terminal for errors, run `npm install` again     |
| `Access denied for user root`       | Re-check your MySQL password in `backend/.env`                  |

---

## 📚 What I Learned Building This

- Setting up a full REST API with Express and MySQL
- Connecting React frontend to a Node.js backend using `fetch()`
- Designing a relational database with foreign keys
- Managing state across multiple pages in React
- Building reusable UI components with hover effects and animations
- Using environment variables to protect sensitive credentials
- Handling CRUD operations end-to-end from UI to database

---

## 👨‍💻 Author

**Built by:** ANILKUMAR JHA
**Stack:**  HTML, CSS ,React · Node.js · Express · MySQL  
**Purpose:** Frontend skills project — Clinic Management System  

---

> 💡 **Tip:** Always start the **backend first**, then the **frontend.**  
> The frontend needs the API to be running to load any data.