import React, { useState, useEffect } from "react";
import {
  Calendar,
  Leaf,
  Star,
  Crown,
  Award,
  Clock,
  Headphones,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import "../styles/Home.css";

/* -----------------------------------------------------
   HERO IMAGES (STORE THESE IN public/images/)
------------------------------------------------------- */
const HERO_IMAGES = [
  "/hero1.jpg",
  "/hero2.jpg",
  "/hero3.jpg",
  "/hero4.jpg",
  "/hero5.jpg",
  "/hero6.jpg",
];

export default function Home() {
  const [slide, setSlide] = useState(0);

  // Auto-slide every 2 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 2000);

    return () => clearInterval(timer);
  }, []);

  const next = () => setSlide((slide + 1) % HERO_IMAGES.length);
  const prev = () =>
    setSlide((slide - 1 + HERO_IMAGES.length) % HERO_IMAGES.length);

  return (
    <>
      {/* ==========================================================
          1️⃣ HERO SECTION — AUTO SLIDING CAROUSEL
      =========================================================== */}
      <section className="hero">
        {HERO_IMAGES.map((src, index) => (
          <div
            key={index}
            className={`slide ${index === slide ? "active" : ""}`}
            style={{ backgroundImage: `url(${src})` }}
          >
            <div className="overlay"></div>
          </div>
        ))}

        {/* ARROWS
        <button className="arrow left" onClick={prev}>
          <ChevronLeft size={26} />
        </button>
        <button className="arrow right" onClick={next}>
          <ChevronRight size={26} />
        </button> */}

        {/* DOTS */}
        <div className="dots">
          {HERO_IMAGES.map((_, i) => (
            <div
              key={i}
              onClick={() => setSlide(i)}
              className={`dot ${slide === i ? "active" : ""}`}
            ></div>
          ))}
        </div>

        {/* TEXT CONTENT */}
        <div className="hero-content">
          <h1>
            Create <span className="magical">Magical</span> Events
          </h1>

          <p>
            Professional event management for weddings, birthdays, corporate
            events, and special occasions. From intimate gatherings to grand
            celebrations, we make every moment unforgettable.
          </p>

          <button onClick={() => window.location.href = "/dashboard"}
            className="hero-btn"
            
          >
            <Calendar size={18} />
            Start Planning
          </button>
        </div>
      </section>

      {/* ==========================================================
          2️⃣ PRICING SECTION
      =========================================================== */}
      <section className="pricing">
        <h2>Choose Your Package</h2>
        <p className="subtitle">
          Flexible pricing options to suit every celebration
        </p>

        <div className="pricing-box">
          {/* Silver */}
          <PriceCard
            name="SILVER"
            price="₹41.5K"
            color="mint"
            icon={<Leaf size={42} />}
            features={[
              "Basic decoration",
              "Photography coverage",
              "Music system",
              "Basic lighting",
            ]}
          />

          {/* Gold */}
          <PriceCard
            name="GOLD"
            price="₹83K"
            color="blue"
            badge="Most Popular"
            icon={<Star size={42} />}
            features={[
              "Premium decoration",
              "Professional photography",
              "HD videography",
              "Premium catering",
              "Advanced lighting",
            ]}
          />

          {/* Diamond */}
          <PriceCard
            name="DIAMOND"
            price="₹1.66 L"
            color="pink"
            icon={<Crown size={42} />}
            features={[
              "Luxury decoration",
              "Cinematic photography",
              "4K videography",
              "Gourmet catering",
              "Designer lighting",
              "Luxury transportation",
            ]}
          />
        </div>
      </section>

      {/* ==========================================================
          3️⃣ WHY CHOOSE US SECTION
      =========================================================== */}
      <section className="why">
        <h2>Why Choose EventPro?</h2>
        <p className="subtitle">
          We bring your vision to life with expert care
        </p>

        <div className="why-box">
          <FeatureCard
            title="Passionate Team"
            desc="Dedicated professionals who care about your special day"
            icon={<HeartIcon />}
          />

          <FeatureCard
            title="Award Winning"
            desc="Recognized for excellence in event management"
            icon={<Award size={32} color="white" />}
          />

          <FeatureCard
            title="On-Time Delivery"
            desc="Punctual, dependable and well-coordinated"
            icon={<Clock size={32} color="white" />}
          />

          <FeatureCard
            title="24/7 Support"
            desc="Round-the-clock assistance for your peace of mind"
            icon={<Headphones size={32} color="white" />}
          />
        </div>
      </section>
    </>
  );
}

/* ===============================================================
   PRICE CARD COMPONENT
================================================================ */
function PriceCard({ name, price, color, features, icon, badge }) {
  return (
    <div className={`card ${color}`}>
      {badge && <span className="badge">{badge}</span>}

      <div className={`icon ${color}`}>{icon}</div>

      <h3>{name}</h3>
      <h2 className="card-price">{price}</h2>

      <ul>
        {features.map((f, i) => (
          <li key={i}>✓ {f}</li>
        ))}
      </ul>

      <button onClick={() => window.location.href = "/dashboard"} className={`card-btn ${color}`}>Choose {name}</button>
    </div>
  );
}

/* ===============================================================
   FEATURE CARD COMPONENT
================================================================ */
function FeatureCard({ icon, title, desc }) {
  return (
    <div className="feature">
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </div>
  );
}

/* ===============================================================
   CUSTOM HEART ICON
================================================================ */
function HeartIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
      <path d="M12 21s-6.7-4.4-10-9.5C-1.5 6.3 1.4 2 5.5 2 8 2 10 4 12 6c2-2 4-4 6.5-4 4.1 0 7 4.3 3.5 9.5C18.7 16.6 12 21 12 21z" />
    </svg>
  );
}
