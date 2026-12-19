import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { CarFront, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return <header className="navbar"><Link to="/" className="brand"><CarFront size={25}/> ParkEase</Link>
    <nav><NavLink to="/">Home</NavLink><NavLink to="/explore">Explore parking</NavLink><NavLink to="/bookings">My bookings</NavLink>{user && <><NavLink to="/vehicles">Vehicles</NavLink>{user.role === "admin" && <NavLink to="/admin">Admin</NavLink>}</>}</nav>
    <div className="nav-right">{user ? <><span className="user-name">{user.name}</span><button className="icon-btn" title="Logout" onClick={() => { logout(); navigate("/login"); }}><LogOut size={18}/></button></> : <><Link to="/login">Login</Link><Link className="btn small" to="/register">Sign up</Link></>}</div>
  </header>;
}
