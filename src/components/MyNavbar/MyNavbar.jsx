import React, { useEffect, useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { FaSearch, FaUserCircle } from "react-icons/fa";
import { useDashboard } from "../../context/DashboardContext";
import "./MyNavbar.css";

const MyNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { search, setSearch } = useDashboard();
  const [user, setUser] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  const handleAboutClick = (e) => {
    if (location.pathname === "/") {
      e.preventDefault();
      const aboutSection = document.getElementById("about-section");
      if (aboutSection) {
        aboutSection.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const handleMentorClick = (e) => {
    if (location.pathname === "/") {
      e.preventDefault();
      const mentorSection = document.getElementById("mentor-section");
      if (mentorSection) {
        mentorSection.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser && storedUser !== "undefined") {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
      } catch (error) {
        console.error("Gagal parse user:", error);
        setUser(null);
      }
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={`navbar${scrolled ? " navbar--scrolled" : ""}`}>
      <div className="nav-left">
        <div className="logo" onClick={() => navigate("/")} style={{ cursor: "pointer" }}>Hifive</div>
        <div className="nav-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/about">About</NavLink>
          {user && <NavLink to="/dashboard">Dashboard</NavLink>}
        </div>
      </div>

      <div className="nav-search">
        <FaSearch className="search-icon" />
        <input type="text" placeholder="Cari Kursus..." value={search || ""} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="nav-right">
        {user ? (
          <div className="user">
            <FaUserCircle />
            <span>{user.nama_user}</span>
            <button className="logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <button className="btn-login-nav" onClick={() => navigate("/login")} style={{ padding: "8px 20px", backgroundColor: "#007bff", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>
            Login
          </button>
        )}
      </div>
    </nav>
  );
};

export default MyNavbar;

