import React from "react";
import { Calendar, Facebook, Instagram, Twitter } from "lucide-react";
import "../styles/Footer.css";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-grid">

        {/* Brand */}
        <div className="footer-brand">
          <div className="footer-logo">
            <Calendar size={26} color="white" />
          </div>

          <div className="brand-content">
            <h2 className="brand-name">EventPro</h2>
            <p className="brand-desc">
              Creating unforgettable moments for
              <br />
              every celebration.
            </p>
          </div>
        </div>

        {/* Services */}
        <div className="footer-column">
          <h3 className="footer-title">Services</h3>
          <p>Wedding Planning</p>
          <p>Birthday Parties</p>
          <p>Corporate Events</p>
          <p>Anniversary Celebrations</p>
        </div>

        {/* Company */}
        <div className="footer-column">
          <h3 className="footer-title">Company</h3>
          <p>Reviews</p>
          <p>Dashboard</p>
          <p>Login</p>
          <p>Contact Us</p>
        </div>

        {/* Connect */}
        <div className="footer-column social-column">
          <h3 className="footer-title">Connect</h3>
          <div className="social-icons">
            <button className="social-box" aria-label="Facebook">
              <Facebook size={16} color="white" />
            </button>
            <button className="social-box" aria-label="Instagram">
              <Instagram size={16} color="white" />
            </button>
            <button className="social-box" aria-label="Twitter">
              <Twitter size={16} color="white" />
            </button>
          </div>
        </div>

      </div>

      <div className="footer-bottom">
        © 2024 EventPro. All rights reserved. | Powered by Readdy
      </div>
    </footer>
  );
};

export default Footer;
