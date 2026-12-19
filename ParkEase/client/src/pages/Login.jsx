import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Login() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState("");
  const {login}=useAuth(); const nav=useNavigate();
  const submit=async e=>{e.preventDefault();setError("");try{await login(email,password);nav("/");}catch(err){setError(err.response?.data?.message||"Login failed");}};
  return <div className="auth-wrap"><form className="card auth-card" onSubmit={submit}><div className="eyebrow">WELCOME BACK</div><h1>Sign in to ParkEase</h1><p className="muted">Find a space. Reserve with confidence.</p>{error&&<div className="error">{error}</div>}<label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="btn full">Login</button><p className="muted center">New here? <Link to="/register">Create an account</Link></p></form></div>;
}
