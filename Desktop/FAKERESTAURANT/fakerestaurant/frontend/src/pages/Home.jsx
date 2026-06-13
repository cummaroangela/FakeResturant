// src/pages/Home.jsx
/*import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";*/

import "../styles/global.css";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function Home() {
  const token = localStorage.getItem("token"); // Controlla se l'utete è autenticato

  return (
    <div className="page">
      <Navbar />

      <section className="home-hero">
        <h1 className="home-title">FakeRestaurant 🍝</h1>
        <p className="home-subtitle">
          La piattaforma satirica dove puoi recensire, elogiare o distruggere
          i ristoranti più discutibili del pianeta.
        </p>

        <div className="home-actions">
          {/* Disponibile per CHIUNQUE (Ospiti e Loggati) */}
          <Link to="/restaurants" className="btn big-btn">
            🍽️ Esplora Ristoranti
          </Link>

          {token ? (
            /* 🔒 Mostra solo se l'utente è LOGGATO */
            <Link to="/add-restaurant" className="btn secondary-btn">
              ➕ Aggiungi un Ristorante
            </Link>
          ) : (
            /* 🌍 Mostra questo avviso se l'utente è un OSPITE */
            <div style={{ width: "100%", marginTop: "20px" }}>
              <p style={{ fontSize: "0.95rem", color: "var(--text-soft)", marginBottom: "10px" }}>
                🔒 Vuoi aggiungere un locale, votare o scrivere recensioni?
              </p>
              <Link to="/login" className="btn secondary-btn" style={{ fontSize: "0.9rem", padding: "10px 20px" }}>
                🔑 Accedi per sbloccare tutte le funzioni
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Home;
