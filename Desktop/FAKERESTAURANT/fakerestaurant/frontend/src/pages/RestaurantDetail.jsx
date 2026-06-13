

import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { decodeToken } from "../utils/jwt";

export default function RestaurantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [rest, setRest] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(1);
  const [loading, setLoading] = useState(true);
  const [myVotes, setMyVotes] = useState(new Set());

  const token = localStorage.getItem("token");
  const me = token ? decodeToken(token) : null;

  const fetchReviews = async () => {
    const revRes = await fetch(`http://localhost:5000/api/restaurants/${id}/reviews`);
    const revs = await revRes.json();
    setReviews(Array.isArray(revs) ? revs : []);
  };

  const fetchMyVotes = async () => {
    if (!token) return;
    const res = await fetch(`http://localhost:5000/api/restaurants/${id}/my-votes`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setMyVotes(new Set(Array.isArray(data) ? data : []));
  };

  const fetchRestaurantData = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/restaurants/${id}`);
      if (!res.ok) {
        setRest(null);
      } else {
        const data = await res.json();
        setRest(data);
      }
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchRestaurantData();
      await fetchReviews();
      await fetchMyVotes();
      setLoading(false);
    })();
  }, [id]);

  const handleDeleteRestaurant = async () => {
    if (!confirm("Eliminare definitivamente questo ristorante?")) return;
    const res = await fetch(`http://localhost:5000/api/restaurants/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return alert("Errore eliminazione");
    alert("Ristorante eliminato!");
    navigate("/restaurants");
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!token) return alert("Devi essere loggato per commentare");
    const res = await fetch(`http://localhost:5000/api/restaurants/${id}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ comment, rating }),
    });
    if (!res.ok) { const err = await res.json(); return alert(err.error || "Errore"); }
    await fetchReviews();
    setComment(""); setRating(1);
  };

  const handleLike = async (reviewId) => {
    if (!token) return alert("Devi essere loggato per votare le recensioni");
    await fetch(`http://localhost:5000/api/reviews/${reviewId}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    });
    await fetchReviews();
    await fetchMyVotes();
  };

  const handleDeleteReview = async (reviewId) => {
    if (!confirm("Eliminare la tua recensione?")) return;
    const res = await fetch(`http://localhost:5000/api/reviews/${reviewId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return alert("Errore eliminazione");
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
  };

  if (loading) return (<><Navbar /><main className="container"><p>Caricamento...</p></main></>);
  if (!rest) return (<><Navbar /><main className="container"><p>Ristorante non trovato</p></main></>);

  const topReviewId = reviews.length > 0 ? reviews[0].id : null;

  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: 20 }}>

        <h2>{rest.name}</h2>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 20 }}>
          <div style={{ flex: 1 }}>
            {rest.image_url && (
              <img src={`http://localhost:5000${rest.image_url}`} alt={rest.name}
                style={{ width: "100%", maxHeight: 360, objectFit: "cover", borderRadius: 10 }} />
            )}
            <p style={{ marginTop: 12 }}>{rest.description}</p>
          </div>
          
          <aside style={{ width: 260, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ background: "#fff7e6", padding: 12, borderRadius: 10, border: "1px solid #e3b9a2" }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>📍 Indirizzo</div>
              <div style={{ fontSize: 13, color: "#7a5c44" }}>
                {rest.address || `${parseFloat(rest.latitude).toFixed(5)}, ${parseFloat(rest.longitude).toFixed(5)}`}
              </div>
            </div>
          </aside>
        </div>

        {/* Sezione Recensioni */}
        <section>
          <h3 style={{ marginBottom: 16 }}>Recensioni</h3>
          {token ? (
            <form onSubmit={handlePost} style={{ display: "grid", gap: 8, marginBottom: 20, background: "#fff", padding: 16, borderRadius: 12, border: "1px solid #eee" }}>
              <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Scrivi la tua esperienza surreale..." rows={3} required></textarea>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <select value={rating} onChange={e => setRating(Number(e.target.value))} style={{ width: 90, padding: "7px 10px", fontSize: 14 }}>
                  <option value={1}>⭐ 1</option>
                  <option value={2}>⭐ 2</option>
                  <option value={3}>⭐ 3</option>
                  <option value={4}>⭐ 4</option>
                  <option value={5}>⭐ 5</option>
                </select>
                <button className="btn big-btn" type="submit" style={{ padding: "8px 18px", fontSize: "0.88rem" }}>Invia recensione</button>
              </div>
            </form>
          ) : (
            <div style={{ marginBottom: 20, background: "#fdf8f5", padding: "12px 16px", borderRadius: 10, border: "1px solid #f3d9cb", color: "#6f5435" }}>
              🔒 Vuoi lasciare il tuo voto o commentare? <Link to="/login" style={{ color: "var(--red)", fontWeight: "bold" }}>Accedi alla piattaforma</Link>
            </div>
          )}

          <div style={{ display: "grid", gap: 12 }}>
            {reviews.map((r) => {
              const isTop = r.id === topReviewId && r.votes > 0;
              const liked = myVotes.has(r.id);
              const isOwn = me && me.id === r.user_id;

              return (
                <div key={r.id} style={{ background: isTop ? "linear-gradient(135deg, #fff8e7, #fff3d0)" : "#fff", padding: 16, borderRadius: 12, border: isTop ? "2px solid #f0c040" : "1px solid #eee", boxShadow: isTop ? "0 4px 16px rgba(240,192,64,0.2)" : "0 2px 8px rgba(0,0,0,0.05)", position: "relative" }}>
                  {isTop && <div style={{ position: "absolute", top: -12, left: 16, background: "linear-gradient(90deg, #f0c040, #e67e22)", color: "white", fontSize: 11, fontWeight: 800, padding: "3px 12px", borderRadius: 20, letterSpacing: 1, textTransform: "uppercase" }}>🏆 Recensione Top</div>}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginTop: isTop ? 8 : 0 }}>
                    <div>
                      <strong style={{ color: "#3d2b1a" }}>{r.username}</strong>
                      {r.rating > 0 && <span style={{ marginLeft: 8, fontSize: 13 }}>{"⭐".repeat(r.rating)}</span>}
                      <span style={{ color: "#aaa", fontSize: 12, marginLeft: 8 }}>{new Date(r.created_at).toLocaleString("it-IT")}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      {!isOwn && (
                        <button onClick={() => handleLike(r.id)} title={liked ? "Rimuovi like" : "Metti like"} style={{ background: liked ? "#fff0d0" : "#f8f8f8", border: liked ? "1.5px solid #e67e22" : "1.5px solid #ddd", borderRadius: 20, padding: "5px 14px", cursor: "pointer", fontSize: 15, fontWeight: 700, color: liked ? "#e67e22" : "#999", display: "flex", alignItems: "center", gap: 5, transition: "all 0.15s" }}>
                          ⭐ <span style={{ fontSize: 13 }}>{r.votes ?? 0}</span>
                        </button>
                      )}
                      {isOwn && <span style={{ fontSize: 13, color: "#bbb", marginRight: 4 }}>⭐ {r.votes ?? 0}</span>}
                      {token && isOwn && <button onClick={() => handleDeleteReview(r.id)} style={{ background: "none", border: "1.5px solid #e74c3c", color: "#e74c3c", borderRadius: 8, padding: "4px 10px", fontSize: 12, cursor: "pointer", fontWeight: 700 }}>Elimina</button>}
                    </div>
                  </div>
                  <p style={{ marginTop: 10, color: "#3d2b1a", lineHeight: 1.6 }}>{r.comment}</p>
                </div>
              );
            })}
            {reviews.length === 0 && <p style={{ color: "#aaa", textAlign: "center", padding: 24 }}>Nessuna recensione ancora — sii il primo! 🍝</p>}
          </div>
        </section>
      </main>
    </>
  );
}