import { NavLink, Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import useAuth from "../hooks/useAuth";

const item = ({ isActive }) =>
  `block rounded-md px-3 py-2 text-sm font-medium ${isActive ? "bg-tide-light text-tide-dark" : "text-ink/70 hover:bg-white"}`;

export default function DashboardLayout() {
  const { hasRole } = useAuth();
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-[200px_1fr]">
        <aside>
          <nav className="flex gap-1 md:flex-col" aria-label="Dashboard">
            <NavLink to="/dashboard" end className={item}>Overview</NavLink>
            {(hasRole("CAMPAIGN_CREATOR") || hasRole("ADMIN")) && (
              <NavLink to="/dashboard/new" className={item}>New campaign</NavLink>
            )}
            <NavLink to="/dashboard/profile" className={item}>Profile</NavLink>
            {hasRole("ADMIN") && <NavLink to="/dashboard/admin" className={item}>Administration</NavLink>}
          </nav>
        </aside>
        <main className="min-w-0"><Outlet /></main>
      </div>
    </div>
  );
}
