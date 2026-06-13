// src/components/Navbar.jsx
import { Link, useNavigate } from "react-router-dom";
import "../styles/global.css";

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token"); // Controlla lo stato di accesso

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/"); // Ritorna alla Home pubblica
  };

  return (
    <nav className="navbar">
      <div className="nav-logo" onClick={() => navigate("/")} style={{ cursor: "pointer" }}>
        FakeRestaurant 🍝
      </div>

      <ul className="nav-links">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/restaurants">Ristoranti</Link></li>
        
        {token ? (
          /* 🔒 Link visibili solo all'utente loggato */
          <>
            <li><Link to="/profile">Profilo</Link></li>
            <li><button onClick={handleLogout} className="logout-btn">Logout</button></li>
          </>
        ) : (
          /* 🌍 Bottone visibile solo all'ospite anonimo */
          <li>
            <Link to="/login" className="logout-btn" style={{ textDecoration: "none", display: "inline-block" }}>
              Accedi
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}

export default Navbar;
