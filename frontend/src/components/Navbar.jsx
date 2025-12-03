import React from "react";
import { Link } from "react-router-dom";
import "../styles/Navbar.css";
import { Calendar } from "lucide-react";

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* Left Logo */}
        <div className="navbar-left">
          <div className="logo-icon">
            <Calendar size={20} color="white" />
          </div>
          <h1 className="logo-text">EventPro</h1>
        </div>

        {/* Right Menu */}
        <div className="navbar-right">
          

          {/* Dashboard Route Navigation */}
          <Link to="/dashboard" className="dashboard-btn">
            Dashboard
          </Link>
          {/* login page*/}
         {/* <Link to="/admin-login" className="nav-login">Login</Link> */}

        </div>

      </div>
    </nav>
  );
};

export default Navbar;
