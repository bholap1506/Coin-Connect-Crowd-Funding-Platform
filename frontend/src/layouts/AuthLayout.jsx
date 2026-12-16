import { Link, Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <Link to="/" className="mb-6 font-display text-2xl font-bold">CoinConnect</Link>
      <div className="w-full max-w-md rounded-lg border border-rule bg-white p-6 shadow-sm">
        <Outlet />
      </div>
    </div>
  );
}
