import Navbar from "../components/Navbar";
import "../styles/global.css";
import { useEffect, useState } from "react";

function Profile() {
  const [user, setUser] = useState(null);
  // Stato per gestire la visibilità dell'email
  const [showEmail, setShowEmail] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const [, payload] = token.split(".");
      const decoded = JSON.parse(atob(payload));
      setUser(decoded);
    } catch (err) {
      console.error("Errore decodifica token", err);
    }
  }, []);

  if (!user) {
    return (
      <>
        <Navbar />
        <div className="profile-container">
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "1rem" }}>
            Caricamento profilo...
          </p>
        </div>
      </>
    );
  }

  // Iniziale dell'username per l'avatar
  const initial = user.username ? user.username[0].toUpperCase() : "?";

  return (
    <>
      <Navbar />

      <div className="profile-container">
        <h2>Il tuo profilo</h2>

        <div className="profile-card">
          {/* Avatar con iniziale */}
          <div className="profile-avatar">{initial}</div>

          {/* Nome utente grande */}
          <div className="profile-username">{user.username}</div>

          {/* Dettagli */}
          <p className="profile-email-row">
            <strong>Email</strong>
            <span>
              {showEmail ? (
                user.email || "non disponibile"
              ) : (
                <span className="email-placeholder">••••••••@••••.•••</span>
              )}
            </span>
            <button 
              className="toggle-email-btn" 
              onClick={() => setShowEmail(!showEmail)}
              aria-label={showEmail ? "Nascondi email" : "Mostra email"}
            >
              {showEmail ? "Nascondi" : "Mostra"}
            </button>
          </p>
          
          <p>
            <strong>Ruolo</strong>
            <span>🍝 Critico Gastronomico</span>
          </p>
        </div>
      </div>
    </>
  );
}

export default Profile;