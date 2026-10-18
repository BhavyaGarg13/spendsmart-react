
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import "../components/layout.css";

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <Sidebar
        open={menuOpen}
        onNavigate={() => setMenuOpen(false)}
      />

      {menuOpen && (
        <div
          className="scrim"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="app-main">
        <Navbar onMenuClick={() => setMenuOpen(true)} />

        <main id="main" className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
