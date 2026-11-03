# CampusPulse — College Club & Event Management Web System

CampusPulse is a comprehensive, full-stack web application designed for colleges and universities to manage multiple campus clubs, student memberships, event ticketing, and attendance tracking with role-based access control.

---

## 🌟 Key Features

### 1. Multi-Club Management (Dean / College Admin)
- **Register & Manage Multiple Clubs**: Create official college clubs across domains (Technical, Cultural, Sports, Innovation & E-Cell, Social, Academic).
- **Appoint Club Presidents**: Assign students or leads as official Presidents of specific clubs.
- **College-Wide Oversight**: View member rosters, event metrics, and participation analytics.

### 2. Scoped President Studio (Club Presidents)
- **Scoped Management**: Each Club President (e.g., Coding Club President, Cultural Club President) has a dedicated management studio scoped strictly to their club.
- **Member Management**:
  - Add new members with Roll No, Department, Year, and Email.
  - Assign club roles (President, Vice-President, Tech Lead, Event Coordinator, Design Lead, Core Member, Volunteer).
  - Edit member roles and statuses (Active / Inactive).
  - Remove members.
- **Event Management**:
  - Create, schedule, and edit club events with custom banners, seat limits, entry fees, and venues.
  - Real-time Attendee Roster: View registered students, search by roll number or ticket pass code.
  - 1-Click Check-In / Attendance Tracker.
  - Export attendee lists directly to CSV file.
- **Auditions & Join Requests**: Review student applications, view skills and reasons, and 1-click approve them directly into the club roster.
- **Club Notice Board**: Broadcast pinned announcements and updates to club members.

### 3. Student Hub & Event Pass Wallet
- **Clubs Directory**: Browse active clubs, view mission statements, faculty advisors, meeting schedules, and apply for membership.
- **Events & Fests**: Discover hackathons, workshops, and concerts with real-time seat availability bars.
- **Instant Event RSVP**: 1-click registration with instant celebration effects.
- **Digital E-Passes with QR Codes**: High-fidelity digital ticket badges rendered with QR codes for fast gate check-in.

---

## 🚀 Quick Start Guide

### 1. Start the Application
The project is completely self-contained. Run the following command from the project root:

```bash
npm start
```

This starts the unified server serving both the REST API and the React frontend on:
👉 **`http://localhost:5000`**

### 2. Development Mode (with Hot Module Replacement)
If you want to edit frontend code with instant Vite live reload:

```bash
npm run dev
```

---

## 🔑 Pre-Configured Demo Accounts

A **1-Click Demo Switcher** is pinned at the top of the webpage so you can test all roles instantly without typing credentials!

| Role | Name & Club | Email | Password | What You Can Test |
|---|---|---|---|---|
| **College Admin / Dean** | Dr. Alok Mathur | `admin@college.edu` | `admin123` | Create new clubs, appoint presidents, college-wide stats |
| **Club President** | Aryan Sharma (*CodeCraft - Coding Club*) | `aryan@college.edu` | `president123` | Add/edit coding club members, create hackathons, check-in attendees |
| **Club President** | Sneha Patil (*RoboSapiens - Robotics Club*) | `sneha@college.edu` | `president123` | Manage robotics members, schedule RoboWars tournaments |
| **Club President** | Rohan Verma (*Tarang - Cultural Society*) | `rohan@college.edu` | `president123` | Manage music/arts members, review audition requests |
| **Student** | Pooja Rao | `pooja@college.edu` | `student123` | Register for events, view QR digital passes, apply to clubs |

*You can also click **"Reset Data"** in the top navigation bar at any time to restore the database to its pristine demo state.*

---

## 🛠️ Tech Stack & Architecture

- **Backend**: Node.js, Express, SQLite (`node:sqlite` native persistence)
- **Security**: JWT authentication, bcrypt password hashing, role-based access control middleware
- **Frontend**: React 19, Vite 8, Tailwind CSS, Lucide Icons, Canvas Confetti, QRCode
- **Database File**: `server/campus_clubs.db` (auto-initializes and auto-seeds on first run)

---

## 📂 Project Structure

```
Bhau project/
├── client/                     # Frontend React SPA
│   ├── src/
│   │   ├── components/         # UI components & modals
│   │   │   ├── Navbar.jsx          # Top navigation with 1-click Demo Switcher
│   │   │   ├── ClubsView.jsx       # Directory of college clubs
│   │   │   ├── EventsView.jsx      # Campus events & RSVP list
│   │   │   ├── PresidentStudio.jsx # Scoped Club President management studio
│   │   │   ├── ClubDetailModal.jsx # Full club information & member list
│   │   │   ├── AddMemberModal.jsx  # Member addition & role assignment
│   │   │   ├── CreateEventModal.jsx# Event creation & editing
│   │   │   ├── AttendeesModal.jsx  # Check-in roster & CSV export
│   │   │   ├── TicketModal.jsx     # Digital pass with QR code
│   │   │   ├── MyPassesView.jsx    # Student's pass wallet
│   │   │   └── AnalyticsView.jsx   # College-wide engagement report
│   │   ├── services/
│   │   │   └── api.js              # REST client wrapper
│   │   ├── App.jsx             # Main application orchestrator
│   │   └── index.css           # Modern Tailwind CSS styling
│   └── package.json
├── server/                     # Backend API & Database
│   ├── src/
│   │   ├── routes/             # REST endpoints (auth, clubs, members, events, etc.)
│   │   ├── auth.js             # JWT & role permission helper
│   │   ├── db.js               # SQLite connection & schema initialization
│   │   ├── seed.js             # Realistic sample college data generator
│   │   └── index.js            # Express server entrypoint
│   └── package.json
├── start-dev.js                # Concurrent dev runner
├── package.json                # Root package scripts
└── README.md
```
