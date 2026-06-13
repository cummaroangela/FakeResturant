

import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import FakeMap from "../components/FakeMap";
import "../styles/global.css";

export default function NewRestaurant() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // 🧭 Intercettiamo se siamo qui in modalità "Modifica"
  const restaurantToEdit = location.state?.restaurantToEdit; 
  const isEditing = !!restaurantToEdit;

  // Inizializziamo gli stati
  const [name, setName] = useState(restaurantToEdit?.name || "");
  const [desc, setDesc] = useState(restaurantToEdit?.description || "");
  const [file, setFile] = useState(null);
  const [address, setAddress] = useState(restaurantToEdit?.address || "");
  
  const [position, setPosition] = useState(
    restaurantToEdit 
      ? { lat: restaurantToEdit.latitude, lng: restaurantToEdit.longitude } 
      : null
  );

  const token = localStorage.getItem("token");

  // 🛡️ REINDIRIZZAMENTO DI SICUREZZA ANTI-PAGINA BIANCA
  // Se l'utente non è loggato (anche a causa del clear), lo buttiamo fuori al login prima che rompa i componenti
  useEffect(() => {
    if (!token) {
      alert("Sessione non valida o scaduta. Effettua il login!");
      navigate("/login");
    }
  }, [token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) return alert("Devi essere loggato");
    if (!position) return alert("Seleziona una posizione sulla mappa!");

    const fd = new FormData();
    fd.append("name", name);
    fd.append("description", desc);
    fd.append("latitude", position.lat);
    fd.append("longitude", position.lng);
    fd.append("address", address);
    if (file) fd.append("image", file);

    const url = isEditing 
      ? `http://localhost:5000/api/restaurants/${restaurantToEdit.id}`
      : "http://localhost:5000/api/restaurants";
      
    const method = isEditing ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method: method,
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      if (!res.ok) {
        const err = await res.json();
        return alert(err.error || `Errore durante la ${isEditing ? "modifica" : "creazione"}`);
      }

      const restaurantId = isEditing ? restaurantToEdit.id : (await res.json()).id;
      alert(isEditing ? "Ristorante modificato con successo! 🎉" : "Ristorante creato!");
      navigate(`/restaurant/${restaurantId}`);
    } catch (error) {
      console.error(error);
      alert("Errore di connessione con il server");
    }
  };

  // Se il token manca, evitiamo di renderizzare il form e la mappa per prevenire crash a catena
  if (!token) {
    return (
      <>
        <Navbar />
        <main className="form-page-container">
          <p style={{ textAlign: "center", marginTop: 40 }}>Controllo dell'autenticazione in corso...</p>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="form-page-container">
        <h2 className="page-title">
          {isEditing ? "Modifica Ristorante ✏️" : "Aggiungi un nuovo Ristorante 🍽️"}
        </h2>

        <form className="form-card" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nome del Ristorante</label>
            <input
              type="text"
              placeholder="Es: Trattoria Meme & Pasta"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Descrizione</label>
            <textarea
              rows="4"
              placeholder="Racconta perché questo ristorante è un capolavoro... o un disastro."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            ></textarea>
          </div>

          <div className="form-group">
            <label>Posizione (clicca sulla mappa per selezionarla o cambiarla)</label>
            {/* 🛠️ FIX MAPPA: Passiamo sia onAddress che setAddress per aggirare l'errore del FakeMap */}
            <FakeMap
              position={position}
              onSelect={setPosition}
              onAddress={setAddress}
              setAddress={setAddress}
            />
            {!position && (
              <p className="selected-position" style={{ color: "#e67e22" }}>
                ⚠️ Nessuna posizione selezionata — clicca sulla mappa
              </p>
            )}
          </div>

          <div className="form-group">
            <label>
              Immagine del ristorante {isEditing && <span style={{ fontSize: 12, color: "#888" }}>(Lascia vuoto per mantenere quella attuale)</span>}
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0])}
            />
          </div>

          <button className="btn big-btn" type="submit">
            {isEditing ? "Salva Modifiche" : "Crea Ristorante"}
          </button>
        </form>
      </main>
    </>
  );
}
