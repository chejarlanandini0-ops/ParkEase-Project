import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Register() {
  const [form,setForm]=useState({name:"",email:"",password:""});const [error,setError]=useState("");const {register}=useAuth();const nav=useNavigate();
  const change=e=>setForm({...form,[e.target.name]:e.target.value});
  const submit=async e=>{e.preventDefault();setError("");try{await register(form);nav("/");}catch(err){setError(err.response?.data?.message||"Registration failed");}};
  return <div className="auth-wrap"><form className="card auth-card" onSubmit={submit}><div className="eyebrow">GET STARTED</div><h1>Create your account</h1>{error&&<div className="error">{error}</div>}<label>Full name<input name="name" required value={form.name} onChange={change}/></label><label>Email<input name="email" type="email" required value={form.email} onChange={change}/></label><label>Password<input name="password" type="password" minLength="8" required value={form.password} onChange={change}/><small>At least 8 characters</small></label><button className="btn full">Create account</button><p className="muted center">Already registered? <Link to="/login">Login</Link></p></form></div>;
}
