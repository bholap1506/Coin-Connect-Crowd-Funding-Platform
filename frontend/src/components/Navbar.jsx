import { Link, NavLink, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import Button from "./Button";

const linkClass = ({ isActive }) =>
  `rounded px-2 py-1 text-sm font-medium ${isActive ? "text-tide" : "text-ink/70 hover:text-ink"}`;

export default function Navbar() {
  const { user, isAuthenticated, hasRole, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="border-b border-rule bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3" aria-label="Main">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold">
          <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
            <circle cx="16" cy="16" r="15" fill="#0b6e6a" />
            <circle cx="16" cy="16" r="9" fill="none" stroke="#e8a33d" strokeWidth="3" />
          </svg>
          CoinConnect
        </Link>
        <div className="flex flex-wrap items-center gap-1">
          <NavLink to="/" end className={linkClass}>Campaigns</NavLink>
          {isAuthenticated ? (
            <>
              {(hasRole("CAMPAIGN_CREATOR") || hasRole("ADMIN")) && (
                <NavLink to="/dashboard/new" className={linkClass}>Start a campaign</NavLink>
              )}
              <NavLink to="/dashboard" end className={linkClass}>Dashboard</NavLink>
              {hasRole("ADMIN") && <NavLink to="/dashboard/admin" className={linkClass}>Admin</NavLink>}
              <span className="mx-2 hidden text-sm text-ink/60 sm:inline">{user.name}</span>
              <Button variant="secondary" onClick={() => { logout(); navigate("/"); }}>Log out</Button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Log in</NavLink>
              <Link to="/register"><Button>Sign up</Button></Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
