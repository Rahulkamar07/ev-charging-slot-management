# EV Charging Slot Management

A full-stack web-based digital management application built for the **Full Stack Application and Development Laboratory** case study at **VIT Vellore**.

## 📌 Case Study Topic
**EV Charging Slot Management** — Digital Application Development Case Study

## 👨‍💻 Author
**Rahul Kumar Amar** | Registration: 25MCS0036  
School of Computer Science and Engineering, VIT Vellore

## 🛠️ Technology Stack
- **Frontend:** HTML, CSS, JavaScript, ReactJS (CDN)
- **Backend:** Node.js, ExpressJS
- **Database:** MongoDB (Mongoose ODM)
- **Integration:** RESTful APIs, Sessions (express-session), Cookies (cookie-parser)

## 🚀 How to Run

### Prerequisites
- Node.js installed
- MongoDB running locally on port 27017

### Steps
```bash
# 1. Install backend dependencies
cd backend
npm install

# 2. Start the server (from project root)
node backend/server.js

# 3. Open browser at:
http://localhost:5000
```

## 📂 Project Structure
```
Code/
├── backend/
│   ├── models/
│   │   └── Booking.js       # MongoDB schema
│   ├── server.js            # Express server + REST APIs
│   └── package.json
├── frontend/
│   ├── index.html           # Main HTML (React CDN)
│   ├── app.js               # React components (all pages)
│   ├── style.css            # Custom CSS
│   └── screenshots/         # App screenshots for report
└── README.md
```

## 🔑 Sample Test Records

| Booking ID | Phone | Status | Update Allowed? |
|---|---|---|---|
| BK001 | 9876543210 | Pending | ✅ Yes |
| BK002 | 9123456780 | Confirmed | ✅ Yes |
| BK003 | 9000011111 | Completed | ❌ No |
| BK004 | 9888877770 | Cancelled | ❌ No |

## 🌐 REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/bookings` | Get all bookings |
| GET | `/api/search?bookingId=&phone=` | Search a booking by 2 identifiers |
| PUT | `/api/update/:bookingId` | Update permitted fields |

## 📋 Business Rules
- Only `vehicleNumber` and `arrivalTime` are editable
- Updates blocked for `Completed` and `Cancelled` bookings
- Both client-side (JS regex) and server-side (try/catch) validation implemented
