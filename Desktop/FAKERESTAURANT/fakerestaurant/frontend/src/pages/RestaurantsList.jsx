

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { decodeToken } from "../utils/jwt";

export default function RestaurantsList() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const me = token ? decodeToken(token) : null;

  const fetchRestaurants = async (query = "") => {
    setLoading(true);
    try {
      const url = query
        ? `http://localhost:5000/api/restaurants?search=${encodeURIComponent(query)}`
        : "http://localhost:5000/api/restaurants";
      const res = await fetch(url);
      const data = await res.json();
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearch(val);
    fetchRestaurants(val);
  };

  const handleDelete = async (id) => {
    if (!confirm("Eliminare questo ristorante?")) return;
    await fetch(`http://localhost:5000/api/restaurants/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    setList(list.filter((x) => x.id !== id));
  };

  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: 20 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <h2>Ristoranti</h2>
          {token ? (
            <button
              className="btn secondary-btn"
              onClick={() => navigate("/add-restaurant")}
            >
              + Nuovo Ristorante
            </button>
          ) : (
            <Link to="/login" className="btn secondary-btn" style={{ textDecoration: "none" }}>
              🔒 Accedi per aggiungere
            </Link>
          )}
        </div>

        <div style={{ marginBottom: 16 }}>
          <input
            type="text"
            placeholder="🔍 Cerca ristorante per nome..."
            value={search}
            onChange={handleSearch}
            style={{
              width: "100%",
              padding: "10px 14px",
              borderRadius: 8,
              border: "1px solid #e3b9a2",
              fontSize: 15,
              boxSizing: "border-box",
            }}
          />
        </div>

        {loading ? (
          <p>Caricamento...</p>
        ) : list.length === 0 ? (
          <p>Nessun ristorante trovato.</p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
              gap: 16,
            }}
          >
            {list.map((r) => (
              <article key={r.id} className="restaurant-card">
                <div style={{ fontWeight: 800, color: "#c97a40" }}>{r.name}</div>
                <div style={{ fontSize: 13, color: "#6f5435" }}>
                  Aggiunto da: {r.creator}
                </div>
                {r.image_url && (
                  <img
                    src={`http://localhost:5000${r.image_url}`}
                    alt={r.name}
                    style={{
                      width: "100%",
                      height: 140,
                      objectFit: "cover",
                      borderRadius: 8,
                      marginTop: 8,
                    }}
                  />
                )}
                <p style={{ color: "#5c4632" }}>{r.description?.slice(0, 120)}</p>

                <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                  <Link
                    to={`/restaurant/${r.id}`}
                    className="btn big-btn"
                    style={{ padding: "8px 12px", textDecoration: "none" }}
                  >
                    Vedi
                  </Link>

                  {/* Mostra i tasti di gestione solo se loggato e se l'utente è il creatore */}
                  {token && me && r.creator === me.username && (
                    <>
                      <button
  className="btn-edit"
  onClick={() => navigate("/add-restaurant", { state: { restaurantToEdit: r } })}
>
  Modifica
</button>

                      <button
                        className="btn-secondary"
                        onClick={() => handleDelete(r.id)}
                      >
                        Elimina
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </>
  );
}

