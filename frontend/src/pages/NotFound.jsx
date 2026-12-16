import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-2 text-ink/60">The page you are looking for does not exist or has moved.</p>
      <Link to="/" className="mt-4 inline-block text-tide underline">Back to campaigns</Link>
    </div>
  );
}
