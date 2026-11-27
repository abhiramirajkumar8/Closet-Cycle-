import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Leaf, ArrowRight } from "lucide-react";

export default function Auth({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      if (isRegister) await register(form.name, form.email, form.password);
      else await login(form.email, form.password);
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) { setError(err.response?.data?.message || "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  };
  return <section className="auth-page">
    <div className="auth-visual"><div className="auth-visual-copy"><span className="eyebrow light">A MORE CONSCIOUS CLOSET</span><h1>Good style<br/>comes full circle.</h1><p>Find your next favourite. Give your old favourites a new home.</p><div className="auth-note"><Leaf size={18}/> Fashion that feels good, inside and out.</div></div></div>
    <div className="auth-panel"><div className="auth-box"><span className="eyebrow">WELCOME TO CLOSETCYCLE</span><h2>{isRegister ? "Create your account" : "Welcome back"}</h2><p className="muted">{isRegister ? "Join the community and make room for better fashion." : "Sign in to continue your circular style journey."}</p>
      <form onSubmit={submit} className="form-stack">
        {isRegister && <label>Full name<input name="name" value={form.name} onChange={change} placeholder="Your name" required/></label>}
        <label>Email address<input name="email" type="email" value={form.email} onChange={change} placeholder="you@example.com" required/></label>
        <label>Password<input name="password" type="password" value={form.password} onChange={change} placeholder="At least 6 characters" minLength="6" required/></label>
        {error && <div className="error-box">{error}</div>}
        <button className="btn btn-dark btn-wide" disabled={busy}>{busy ? "Please wait..." : isRegister ? "Create account" : "Log in"} <ArrowRight size={17}/></button>
      </form>
      <p className="auth-switch">{isRegister ? "Already a member?" : "New to ClosetCycle?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Log in" : "Create an account"}</Link></p>
    </div></div>
  </section>;
}
