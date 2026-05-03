import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { api } from "../lib/api";

export default function Navbar() {
  const [user, setUser] = useState<{ firstName: string; role: string } | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem("user");
    setUser(stored ? JSON.parse(stored) : null);
    setUnreadCount(0);

    if (!stored || !localStorage.getItem("token")) return;
    api.get("/notifications?limit=1")
      .then((data) => setUnreadCount(data.unreadCount || 0))
      .catch(() => setUnreadCount(0));
  }, [router.asPath]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    router.push("/");
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link href="/" className="navbar-brand">ScholarLink NG</Link>
        <div className="navbar-links">
          <Link href="/opportunities" className="nav-link">Browse</Link>
          {user ? (
            <>
              <Link href="/bookmarks" className="nav-link">Saved</Link>
              <Link href="/applications" className="nav-link">Applications</Link>
              <Link href="/notifications" className="nav-link" style={{ position: "relative" }}>
                Notifications
                {unreadCount > 0 && (
                  <span style={{
                    marginLeft: "0.35rem",
                    minWidth: "1.15rem",
                    height: "1.15rem",
                    padding: "0 0.3rem",
                    borderRadius: "999px",
                    background: "var(--danger)",
                    color: "#fff",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.7rem",
                    fontWeight: 800,
                  }}>
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Link>
              {["institution", "organization"].includes(user.role) && (
                <Link href="/provider" className="nav-link">Provider</Link>
              )}
              {user.role === "admin" && (
                <Link href="/admin" className="nav-link">Admin</Link>
              )}
              <Link href="/profile" className="nav-link">{user.firstName}</Link>
              <button onClick={logout} className="btn btn-outline btn-sm">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">Login</Link>
              <Link href="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
