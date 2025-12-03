import React, { useState } from "react";
import "../styles/AdminLogin.css";
import { User, Lock } from "lucide-react";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    console.log("Admin Login:", email, password);
  };

  return (
    <div className="admin-login-container">

      <div className="ring" style={{ "--clr": "#ff357a" }}>
        <i></i>
        <i></i>
        <i></i>

        <div className="login">
          <h2>Admin Login</h2>

          <form onSubmit={handleLogin}>

            {/* Email */}
            <div className="input-group">
              <User size={18} className="input-icon" />
              <input
                type="email"
                placeholder="Enter admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <div className="input-group">
              <Lock size={18} className="input-icon" />
              <input
                type="password"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Login Button */}
            <button className="admin-login-btn" type="submit">
              Login
            </button>

            {/* Forgot Password */}
            <p className="forgot-text">
              <a href="#">Forgot Password?</a>
            </p>

          </form>
        </div>
      </div>

    </div>
  );
};

export default AdminLogin;
