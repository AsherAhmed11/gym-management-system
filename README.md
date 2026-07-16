# 🏋️‍♂️ SY Fitness Club - Gym Management System

A modern, highly interactive, and responsive full-stack **Gym Management System** built with **HTML5, Vanilla CSS3 (Glassmorphism design)**, and **JavaScript (ES6+)** on the frontend, powered by a **Node.js/Express** REST API and a robust **MySQL** relational database on the backend.

Designed to streamline gym operations, member check-ins, trainers management, equipment maintenance, and financial reporting, this system features a **Dual-Database architecture** with a seamless local browser fallback to support offline prototyping.

---

## 🚀 Key Architectural Highlights

*   **Glassmorphic Frontend Layout**: A premium, state-of-the-art landing page and administrative interface featuring blur backdrops, neon accents (`#ff4444` theme), custom dark mode styling, and dynamic hover effects.
*   **Dual-Database Hybrid System**:
    *   **Online Mode**: Communicates with a local Node.js Express server connected to a MySQL relational database.
    *   **Offline Fallback Mode**: If the backend server is unreachable or fails to respond, a custom fetch interceptor dynamically shifts queries to a mock relational schema stored in the browser's `localStorage`.
*   **Real-time Analytics**: Built-in interactive charts powered by **Chart.js** detailing monthly revenue trends and trainer workloads.
*   **Auto-Calculations**: Auto-expiring memberships, check-in checkout duration logging, and automatic billing amount mapping based on membership packages.

---

## 🛠️ Tech Stack & Libraries

### Frontend
*   **Structure**: HTML5 (Semantic elements)
*   **Styling**: Vanilla CSS3 (Custom design system, CSS Custom Properties/Variables, Flexbox/Grid, Glassmorphism, animations)
*   **Icons**: FontAwesome v6.4.0
*   **Charts**: Chart.js (CDN-delivered)

### Backend
*   **Runtime**: Node.js
*   **Framework**: Express.js
*   **Database Client**: `mysql` / `mysql2`
*   **Development Utility**: `nodemon` (For auto-reloading on change)

### Database
*   **Engine**: MySQL (relational constraints, cascading deletes, default timestamps)

---

## 📊 Database Schema (Entity Relationship Diagram)

The system manages relational database tables for comprehensive gym organization:

```mermaid
erDiagram
    ADMIN {
        int id PK
        string username
        string password
        string full_name
        timestamp created_date
    }
    TRAINER {
        int id PK
        string name
        string phone
        decimal salary
        string shift
        string experience
        string expertise
        string branch
        date hire_date
    }
    PACKAGE {
        int package_id PK
        string package_name
        decimal price
        int duration_months
        text features
        timestamp created_date
    }
    MEMBER {
        int MEMBERID PK
        string FULLNAME
        string EMAIL
        string PHONE
        text ADDRESS
        string PASSWORD
        string MEMBERSHIP
        int TRAINERID FK
        int package_id FK
        date registration_date
        date membership_expiry
        string status
    }
    ATTENDANCE {
        int attendance_id PK
        int member_id FK
        date check_in_date
        time check_in_time
        time check_out_time
    }
    PAYMENT {
        int payment_id PK
        int member_id FK
        decimal amount
        date payment_date
        string payment_method
        int package_id FK
        string status
        string transaction_id
        text notes
    }
    EQUIPMENT {
        int equipment_id PK
        string equipment_name
        int quantity
        date purchase_date
        string condition_status
        date maintenance_date
        date next_maintenance_date
        decimal cost
    }
    FEEDBACK {
        int id PK
        string FULLNAME
        string EMAIL
        int MEMBERID FK
        text FEEDBACKTEXT
        timestamp feedback_date
        int rating
    }
    CLASS_SCHEDULE {
        int class_id PK
        string class_name
        int trainer_id FK
        string day_of_week
        time start_time
        time end_time
        int max_capacity
    }

    MEMBER ||--o| TRAINER : "trains under"
    MEMBER ||--o| PACKAGE : "subscribes to"
    ATTENDANCE }o--|| MEMBER : "logs check-ins"
    PAYMENT }o--|| MEMBER : "made by"
    PAYMENT }o--o| PACKAGE : "purchased package"
    FEEDBACK }o--o| MEMBER : "submitted by"
    CLASS_SCHEDULE }o--o| TRAINER : "conducted by"
```

---

## 🌟 Feature Breakdown

### 1. Landing Page
*   **Hero Intro**: Clean branding, clear call-to-actions, and interactive grid layout.
*   **Service Accordions**: Interactive cards describing Weight Training, Strength Conditioning, and Yoga.
*   **Trainer Showcases**: Displays certified trainer profiles fetched dynamically from the database.
*   **Class Scheduling**: Public timetable mapping weekly workouts and sessions.
*   **Pricing Plans**: Dynamic package grids detailing monthly pricing and perks.
*   **Feedback/Contact Section**: Interactive form allowing public visitors and members to submit reviews.

### 2. Member Portal
*   **Search Console**: Search profiles instantly by entering a unique Member ID.
*   **Active Profile Cards**: Displays active status, renewal dates, assigned trainer names, and contact details.
*   **Visual Progress**: Shows a custom attendance percentage fill-bar illustrating monthly workout consistency.

### 3. Admin Secure Dashboard (SPA)
*   **Overview Stats**: Real-time counters showing Active Members, Total Trainers, Checked-in Today, Monthly Revenue, and Pending Collections.
*   **Analytics Graphs**: 
    *   *Revenue Trend Line Graph* (Chart.js) charting month-over-month income.
    *   *Trainer Workload Bar Chart* (Chart.js) displaying member load counts per instructor.
*   **Expiration Alerts**: Dynamic banner displaying alerts for members with expired or near-expiry memberships.
*   **Member Management**: Full CRUD operations with detailed modals to register, update, and search active/inactive members.
*   **Trainer Directory**: Full CRUD interface for adding instructors, managing shifts, tracking salaries, and deleting profiles.
*   **Attendance logger**: Track member check-ins and check-outs. Live check-out button records timestamps and marks workout completed.
*   **Financial logs**: Catalog incoming payments with transaction references and cash/card/online status tracking.
*   **Equipment Inventory**: Register machines, quantities, purchase costs, and track maintenance states (Good, Needs Repair, Replace) with interactive inspect tools.
*   **Feedback Viewer**: Lists member rating logs with star characters and written reviews.

---

## 💾 Dual-Database Fallback Mechanics
If the frontend cannot contact `http://localhost:5000` (e.g. database setup is incomplete or backend isn't running), it intercepts API fetch calls:
```javascript
window.fetch = async function(url, options) {
    // ...
    // If backend connection fails, automatically switches to local mock database (localStorage)
    // ...
};
```
This initializes a pre-populated relational seed dataset inside browser storage, making the system 100% testable without installing backend runtimes.

---

## ⚙️ Getting Started

### Prerequisites
*   **Node.js** (v14+ recommended)
*   **MySQL Server**

### Step 1: Database Setup
1. Open your MySQL client (e.g., phpMyAdmin, Workbench, or command line).
2. Create or import the schema using:
   ```sql
   source 4d69d601.sql;
   ```
   *This drops `dbproject` if it exists, creates a fresh database, creates all 9 tables, establishes foreign keys, and inserts sample seed data.*

### Step 2: Configure and Start the Backend
1. In the project root, verify `main.js` database config:
   ```javascript
   const pool = mysql.createPool({
       connectionLimit: 10,
       host: 'localhost',
       user: 'root',
       password: '',
       database: 'dbproject'
   });
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run start
   # Or using nodemon:
   npx nodemon main.js
   ```
   *The console will print:* `🚀 Server running on port 5000` and `✅ All endpoints loaded successfully!`

### Step 3: Run the Application
1. Double-click or host `project-1.html` in your browser.
2. Use the following default admin credentials to login:
   *   **Username**: `admin123`
   *   **Password**: `securePass`
   *   *(Alternative Manager: `manager` / `manager123`)*

---

## 📂 Project Directory Structure

```text
├── 4d69d601.sql        # Database schema definitions and seed inserts
├── main.js             # Express backend REST API server 
├── project-1.html      # Responsive Glassmorphic Frontend SPA
├── package.json        # Node.js app configuration and dependencies
└── README.md           # Documentation (This file)
```
