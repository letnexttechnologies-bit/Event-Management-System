import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Dashboard from "./components/Dashboard";
import Footer from "./components/Footer";
import AdminLogin from "./components/AdminLogin";

// Wrapper component to hide/show navbar & footer
function Layout({ children }) {
  const location = useLocation();

  // Pages where navbar + footer SHOULD NOT appear
  const hideLayoutOn = ["/dashboard"];

  const shouldHide = hideLayoutOn.includes(location.pathname);

  return (
    <>
      {/* Show navbar only if NOT in dashboard */}
      {!shouldHide && <Navbar />}

      {children}

      {/* Show footer only if NOT in dashboard */}
      {!shouldHide && <Footer />}
    </>
  );
}

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin-login" element={<AdminLogin />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
