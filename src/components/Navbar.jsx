import { Link, NavLink, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  async function logout() {
    await signOut(auth);
    navigate("/");
  }

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">CC</span>
          <span>Community<span className="brand-light">Connect</span></span>
        </Link>
        <nav>
          {user ? (
            <>
              <NavLink to="/dashboard">Dashboard</NavLink>
              <NavLink to="/reports">Community reports</NavLink>
              <NavLink to="/my-reports">My reports</NavLink>
              {profile?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
              <button className="button button-small button-outline" onClick={logout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <Link to="/register" className="button button-small">Get started</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
