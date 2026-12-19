# ParkEase — Intelligent Parking Reservation & Management

A runnable MERN-stack starter implementation based on the supplied project description.

## Features
- User registration/login with JWT access tokens and role-based access (`user` / `admin`)
- Search parking lots by name, address, vehicle category and available slots
- Manage multiple vehicles
- Create reservations and generate signed QR booking codes
- View/cancel bookings (cancellation allowed for five minutes after booking)
- Extend an active booking (demo payment flow)
- QR-token check-in/check-out from the admin dashboard
- Admin parking-lot and slot management
- Revenue, occupancy, booking trends and popular-location analytics
- Socket.IO live slot-availability updates
- Leaflet/OpenStreetMap parking search with filters and sorting
- Secure Razorpay checkout with backend signature verification

> Keep Razorpay and JWT secrets only in server environment variables. Never expose them to the client.

## Requirements
- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

## 1. Install dependencies

Open two VS Code terminals.

Terminal 1:
```bash
cd server
cp .env.example .env
npm install
npm run seed
npm run dev
```

Terminal 2:
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173

## Default seeded admin
- Email: `admin@parkease.com`
- Password: `Admin@12345`

Change the password and JWT secret before using this outside local development.

## Environment
`server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/parkease
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
RAZORPAY_KEY_ID=rzp_test_replace_me
RAZORPAY_KEY_SECRET=replace_me
QR_SECRET=replace_with_a_long_random_qr_secret
```

`client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Project structure
```text
ParkEase/
├── server/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── middleware/auth.js
│   │   ├── models/{User,Vehicle,ParkingLot,Booking}.js
│   │   ├── routes/{auth,vehicles,lots,bookings,admin}.js
│   │   ├── utils/{asyncHandler,pricing}.js
│   │   ├── seed.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── client/
    ├── src/
    │   ├── components/{Navbar,ProtectedRoute}.jsx
    │   ├── context/AuthContext.jsx
    │   ├── lib/{api,socket}.js
    │   ├── pages/{Login,Register,Dashboard,Vehicles,Bookings,Admin}.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── styles.css
    ├── .env.example
    ├── index.html
    └── package.json
```

## Notes
- A booking reserves one slot for a selected vehicle category.
- The demo uses a fixed hourly rate stored on each parking lot.
- The cancellation window is five minutes from booking creation.
- The booking QR value is signed with `QR_SECRET`. Admins can scan or paste it in the admin check-in/check-out panel.
- Razorpay checkout uses a server-created order and backend HMAC signature verification.

## Deployment

### MongoDB Atlas
1. Create a cluster and database user.
2. Allow the backend host network address (or use a restricted allowlist).
3. Copy the Atlas connection string into `MONGO_URI`.
4. Run `npm run seed` once for the default admin and initial parking lots.

### Backend
1. Deploy `server/` to a Node.js host.
2. Set `PORT`, `MONGO_URI`, `JWT_SECRET`, `QR_SECRET`, `CLIENT_URL`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET`.
3. Set `CLIENT_URL` to the deployed frontend origin.
4. Start with `npm start`.

### Frontend
1. Deploy `client/` to a static host.
2. Set `VITE_API_URL` to `<backend-origin>/api`.
3. Set `VITE_SOCKET_URL` to the backend origin.
4. Build with `npm run build` and publish `dist/`.

### Live URL and repository
After deployment, record the live frontend URL and GitHub repository URL in the project README or release notes. The application does not create those external resources automatically.
