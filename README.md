# 🚗 ParkEase

**Smart Parking Management System for finding, booking, and managing parking in real time**

[![MERN Stack](https://img.shields.io/badge/Stack-MERN-47A248?style=for-the-badge)](https://github.com/chejarlanandini0-ops/ParkEase-Project)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/)
[![Razorpay](https://img.shields.io/badge/Razorpay-Payments-0C2451?style=for-the-badge)](https://razorpay.com/)

---

## 📌 Overview

ParkEase is a full-stack parking reservation platform built with the MERN stack. It helps users discover parking lots, reserve slots, manage vehicles and bookings, complete secure payments, and receive QR-based booking credentials.

Administrators can manage parking lots and slots, verify QR check-ins and check-outs, monitor availability, and review revenue and occupancy analytics.

---

## ✨ Key Features

### For Users

- JWT-based registration and login
- Role-based user and administrator access
- Search parking lots by name, address, vehicle category, and availability
- Interactive map-based parking search using Leaflet and OpenStreetMap
- Register and manage multiple vehicles
- Reserve parking slots for selected time periods
- Generate signed QR booking codes
- View, cancel, and extend active reservations
- Secure Razorpay payments with server-side verification
- Live slot availability updates through Socket.IO
- Responsive React interface

### For Administrators

- Add, update, and manage parking lots and slots
- Verify QR-based check-in and check-out
- Monitor booking activity and parking availability
- View revenue and occupancy analytics
- Review popular locations and booking trends
- Analyze data using Recharts dashboards

---

## 🛠️ Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 18, React Router DOM, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Token, bcrypt |
| Payments | Razorpay |
| Real-Time Communication | Socket.IO |
| Maps | Leaflet, React Leaflet, OpenStreetMap |
| QR Codes | html5-qrcode, qrcode, qrcode.react |
| Analytics | Recharts |
| HTTP Requests | Axios |
| Icons | Lucide React |
| Security | CORS, dotenv, JWT authentication |
| Development | Nodemon, Git, GitHub |

---

## 🏗️ Architecture

```text
React Client
    │
    │ REST API / WebSocket
    ▼
Node.js + Express Server
    │
    ├── JWT and bcrypt authentication
    ├── Booking and pricing logic
    ├── Razorpay order and signature verification
    ├── QR token generation and validation
    └── Socket.IO availability updates
    │
    ▼
MongoDB Database
```

---

## 📂 Repository Structure

```text
ParkEase-Project/
├── ParkEase/
│   ├── client/                 # React frontend
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── context/
│   │   │   ├── lib/
│   │   │   ├── pages/
│   │   │   ├── App.jsx
│   │   │   └── main.jsx
│   │   └── package.json
│   │
│   └── server/                 # Node.js backend
│       ├── src/
│       │   ├── config/
│       │   ├── middleware/
│       │   ├── models/
│       │   ├── routes/
│       │   ├── utils/
│       │   ├── seed.js
│       │   └── server.js
│       ├── .env.example
│       └── package.json
│
├── Phase Wise Templates/       # SDLC and project-planning artifacts
├── Project Documentation/      # Detailed project documentation
├── .gitignore
└── README.md
```

---

## ⚙️ Installation

### Prerequisites

- Node.js 18 or newer
- MongoDB or MongoDB Atlas
- npm
- Razorpay test credentials

### 1. Clone the Repository

```bash
git clone https://github.com/chejarlanandini0-ops/ParkEase-Project.git
cd ParkEase-Project/ParkEase
```

### 2. Configure the Backend

```bash
cd server
cp .env.example .env
npm install
npm run seed
npm run dev
```

Create `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/parkease
JWT_SECRET=replace_with_a_long_random_secret
QR_SECRET=replace_with_another_long_random_secret
CLIENT_URL=http://localhost:5173
RAZORPAY_KEY_ID=your_razorpay_test_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_key_secret
```

### 3. Configure the Frontend

Open another terminal:

```bash
cd ParkEase/client
cp .env.example .env
npm install
npm run dev
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Open **http://localhost:5173**.

---

## 🔑 Default Administrator

```text
Email: admin@parkease.com
Password: Admin@12345
```

> Change the default password and both secret keys before deploying to production.

---

## 💳 Booking and Payment Flow

1. The user searches for an available parking lot.
2. The user chooses a slot and vehicle category.
3. The backend creates a reservation and Razorpay order.
4. Razorpay processes the payment.
5. The backend verifies the HMAC payment signature.
6. ParkEase confirms the booking and generates a signed QR code.
7. The administrator validates the QR code during check-in and check-out.

---

## 🌐 Deployment

### Backend

- Deploy `ParkEase/server` to a Node.js hosting platform.
- Configure all server environment variables.
- Set `CLIENT_URL` to the deployed frontend origin.
- Start the server using:

```bash
npm start
```

### Frontend

- Deploy `ParkEase/client` to a static hosting platform.
- Set `VITE_API_URL` to the deployed backend URL followed by `/api`.
- Set `VITE_SOCKET_URL` to the backend origin.
- Build the frontend:

```bash
npm run build
```

### Database

Create a MongoDB Atlas cluster, database user, and network allowlist, then place the Atlas connection URI in `MONGO_URI`.

---

## 📚 Documentation

Detailed project deliverables are available in:

- [`Project Documentation/`](./Project%20Documentation)
- [`Phase Wise Templates/`](./Phase%20Wise%20Templates)

Included work covers brainstorming, requirements analysis, system design, project planning, development phases, testing, UAT, architecture, and documentation.

---

## 🚀 Future Enhancements

- GPS-based parking navigation
- Real-time dynamic pricing
- Automated number plate recognition
- QR-based gate automation
- Mobile application
- Payment and refund history
- Push notifications
- Advanced demand forecasting
- Multi-city parking support

---

## 🔐 Security Practices

- Passwords are hashed using bcrypt
- Protected routes use JWT authentication
- Role-based authorization separates users and administrators
- Sensitive credentials remain in server environment variables
- Razorpay payments use backend signature verification
- QR booking values use signed QR secrets
- CORS restricts browser access to approved frontend origins

---

## 🤝 Contributing

1. Fork the repository.
2. Create a feature branch.
3. Commit focused changes.
4. Push the branch.
5. Open a pull request.

---

## 📄 License

No license has been declared for this repository. Copyright remains with the project owner until an open-source license is added.

---

## ⭐ Support

If you find ParkEase useful, consider giving the repository a star.