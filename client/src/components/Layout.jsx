import { Link, NavLink, useNavigate } from "react-router-dom";
import { Shirt, PlusCircle, ClipboardList, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = () => { logout(); navigate("/login"); };
  return <div className="app-shell">
    <header className="topbar">
      <Link to="/" className="brand"><span className="brand-icon"><Shirt size={21}/></span><span>closet<span className="brand-accent">cycle</span><small>STYLE GOES AROUND</small></span></Link>
      <nav className="nav-links">
        <NavLink to="/">Marketplace</NavLink>
        {user && <NavLink to="/my-listings">My Listings</NavLink>}
        {user && <NavLink to="/requests">Requests</NavLink>}
        {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
      </nav>
      <div className="nav-user">
        {user ? <><span className="user-name"><UserRound size={16}/> {user.name}</span><button className="btn btn-outline btn-small" onClick={signOut}><LogOut size={15}/> Logout</button></> :
          <><Link className="nav-login" to="/login">Log in</Link><Link className="btn btn-dark btn-small" to="/register">Join ClosetCycle</Link></>}
      </div>
    </header>
    <main>{children}</main>
    <footer className="footer"><span>closetcycle</span><span>Wear more. Waste less. Pass it on.</span><span>© 2026 ClosetCycle</span></footer>
  </div>;
}
