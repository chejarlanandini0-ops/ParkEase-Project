import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Vehicles from "./pages/Vehicles";
import Bookings from "./pages/Bookings";
import Admin from "./pages/Admin";
import Payment from "./pages/Payment";
import Home from "./pages/Home";
import ParkingDetails from "./pages/ParkingDetails";
function Shell(){
 const {user}=useAuth();
 return <><Navbar/><Routes>
  <Route path="/login" element={user?<Navigate to="/explore"/>:<Login/>}/>
  <Route path="/register" element={user?<Navigate to="/explore"/>:<Register/>}/>
  <Route path="/" element={<Home/>}/>
  <Route path="/explore" element={<ProtectedRoute><Dashboard/></ProtectedRoute>}/>
  <Route path="/lots/:id" element={<ProtectedRoute><ParkingDetails/></ProtectedRoute>}/>
  <Route path="/vehicles" element={<ProtectedRoute><Vehicles/></ProtectedRoute>}/>
  <Route path="/bookings" element={<ProtectedRoute><Bookings/></ProtectedRoute>}/>
  <Route path="/admin" element={<ProtectedRoute admin><Admin/></ProtectedRoute>}/>
  <Route
  path="/payment/:bookingId"
  element={
    <ProtectedRoute>
      <Payment />
    </ProtectedRoute>
  }
/>
<Route path="*" element={<Navigate to="/" replace/>}/>
 </Routes><footer>© {new Date().getFullYear()} ParkEase · Intelligent parking, simplified</footer></>;
}
export default function App(){return <BrowserRouter><AuthProvider><Shell/></AuthProvider></BrowserRouter>;}
