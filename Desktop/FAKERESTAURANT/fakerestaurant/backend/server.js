

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();

// CONFIG CORS
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN,
    credentials: true,
  })
);

app.use(express.json());

// Cartella immagini
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// DATABASE
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// MULTER per upload immagini
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// Middleware autenticazione JWT
function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: "Token mancante" });

  const token = header.split(" ")[1];
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Token non valido" });
    req.user = user;
    next();
  });
}

// Registrazione
app.post("/api/auth/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password)
      return res.status(400).json({ error: "Dati mancanti" });

    const hash = await bcrypt.hash(password, 10);

    const [exists] = await db.execute(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );
    if (exists.length > 0)
      return res.status(400).json({ error: "Email già registrata" });

    const [result] = await db.execute(
      "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
      [username, email, hash]
    );

    // 🌟 CORRETTO: Inserita l'email nel token di registrazione
    const token = jwt.sign(
      { id: result.insertId, username, email },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({ message: "Registrazione completata", token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Errore del server" });
  }
});

// Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    if (rows.length === 0)
      return res.status(400).json({ error: "Utente non trovato" });

    const user = rows[0];

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: "Password errata" });

    // 🌟 CORRETTO: Inserita l'email nel token di login (presa da user.email)
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({ message: "Login effettuato", token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Errore del server" });
  }
});

// Reset password
app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword)
      return res.status(400).json({ error: "Dati mancanti" });

    if (newPassword.length < 6)
      return res.status(400).json({ error: "La password deve essere di almeno 6 caratteri" });

    const [rows] = await db.execute("SELECT id FROM users WHERE email = ?", [email]);
    if (rows.length === 0)
      return res.status(404).json({ error: "Email non trovata" });

    const hash = await bcrypt.hash(newPassword, 10);
    await db.execute("UPDATE users SET password = ? WHERE email = ?", [hash, email]);

    res.json({ message: "Password aggiornata con successo" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Errore del server" });
  }
});



/* -------------------------
    RISTORANTI
--------------------------*/

// Lista ristoranti (pubblico)
app.get("/api/restaurants", async (req, res) => {
  try {
    const { search } = req.query;
    let query = `SELECT r.*, u.username AS creator
                 FROM restaurants r
                 JOIN users u ON r.user_id = u.id`;
    const params = [];

    // FIX: supporto ricerca per nome
    if (search && search.trim() !== "") {
      query += " WHERE r.name LIKE ?";
      params.push(`%${search.trim()}%`);
    }

    query += " ORDER BY r.created_at DESC";

    const [rows] = await db.execute(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Errore del server" });
  }
});

// FIX: Singolo ristorante per ID (era mancante)
app.get("/api/restaurants/:id", async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT r.*, u.username AS creator
       FROM restaurants r
       JOIN users u ON r.user_id = u.id
       WHERE r.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ error: "Ristorante non trovato" });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Errore del server" });
  }
});

// Creazione ristorante
app.post(
  "/api/restaurants",
  auth,
  upload.single("image"),
  async (req, res) => {
    try {
      const { name, description, latitude, longitude, address } = req.body;

      const img = req.file ? "/uploads/" + req.file.filename : null;

      const [result] = await db.execute(
        `INSERT INTO restaurants (user_id, name, description, latitude, longitude, address, image_url)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [req.user.id, name, description, latitude, longitude, address || null, img]
      );

      res.json({ message: "Ristorante creato", id: result.insertId });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Errore del server" });
    }
  }
);

// 🌟 NUOVO: Modifica Ristorante (Solo per il creatore originale)
app.put(
  "/api/restaurants/:id",
  auth,
  upload.single("image"),
  async (req, res) => {
    try {
      const restaurantId = req.params.id;
      const { name, description, latitude, longitude, address } = req.body;

      // Verifichiamo prima se il ristorante esiste ed è dell'utente corrente
      const [rows] = await db.execute(
        "SELECT image_url FROM restaurants WHERE id = ? AND user_id = ?",
        [restaurantId, req.user.id]
      );

      if (rows.length === 0) {
        return res.status(403).json({ error: "Non autorizzato o ristorante non trovato" });
      }

      // Se viene caricata una nuova immagine usa quella, altrimenti mantiene quella esistente
      const img = req.file ? "/uploads/" + req.file.filename : rows[0].image_url;

      // Eseguiamo l'aggiornamento dei dati
      await db.execute(
        `UPDATE restaurants 
         SET name = ?, description = ?, latitude = ?, longitude = ?, address = ?, image_url = ?
         WHERE id = ? AND user_id = ?`,
        [name, description, latitude, longitude, address || null, img, restaurantId, req.user.id]
      );

      res.json({ message: "Ristorante aggiornato con successo" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Errore del server" });
    }
  }
);

// Eliminazione ristorante
app.delete("/api/restaurants/:id", auth, async (req, res) => {
  try {
    const id = req.params.id;

    await db.execute(
      "DELETE FROM restaurants WHERE id = ? AND user_id = ?",
      [id, req.user.id]
    );

    res.json({ message: "Ristorante eliminato" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Errore del server" });
  }
});

/* -------------------------
    RECENSIONI
--------------------------*/

app.get("/api/restaurants/:id/reviews", async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT r.*, u.username,
        (SELECT COUNT(*) FROM review_votes WHERE review_id = r.id AND vote = 1) AS votes
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE restaurant_id = ?
       ORDER BY votes DESC, r.created_at DESC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Errore del server" });
  }
});

// MODIFICATO: Rimossa restrizione rigida middleware per supportare gli ospiti anonimi senza crash
app.get("/api/restaurants/:id/my-votes", async (req, res) => {
  try {
    const header = req.headers.authorization;
    
    // Gestione ospite anonimo: restituisce un array vuoto senza bloccare la pagina
    if (!header || !header.startsWith("Bearer ")) {
      return res.json([]); 
    }

    const token = header.split(" ")[1];
    
    jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
      if (err) {
        return res.json([]); // Token invalido o scaduto trattato come ospite
      }

      // Utente verificato ed autenticato
      const [rows] = await db.execute(
        `SELECT review_id FROM review_votes WHERE user_id = ? AND review_id IN (
           SELECT id FROM reviews WHERE restaurant_id = ?
         )`,
        [decoded.id, req.params.id]
      );
      res.json(rows.map(r => r.review_id));
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Errore del server" });
  }
});

app.post("/api/restaurants/:id/reviews", auth, async (req, res) => {
  try {
    const { comment, rating } = req.body;
    const restaurantId = req.params.id;

    const [result] = await db.execute(
      `INSERT INTO reviews (user_id, restaurant_id, comment, rating)
       VALUES (?, ?, ?, ?)`,
      [req.user.id, restaurantId, comment, rating]
    );

    res.json({ message: "Recensione inserita", id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Errore del server" });
  }
});

// FIX: Route DELETE recensione (era completamente mancante!)
app.delete("/api/reviews/:id", auth, async (req, res) => {
  try {
    const id = req.params.id;

    const [result] = await db.execute(
      "DELETE FROM reviews WHERE id = ? AND user_id = ?",
      [id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(403).json({ error: "Non autorizzato o recensione non trouvata" });
    }

    res.json({ message: "Recensione eliminata" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Errore del server" });
  }
});

/* -------------------------
    VOTI
--------------------------*/

app.post("/api/reviews/:id/vote", auth, async (req, res) => {
  try {
    const reviewId = req.params.id;

    const [exists] = await db.execute(
      `SELECT id FROM review_votes WHERE user_id = ? AND review_id = ?`,
      [req.user.id, reviewId]
    );

    if (exists.length > 0) {
      // Se ha già messo like, lo toglie (toggle)
      await db.execute(
        `DELETE FROM review_votes WHERE user_id = ? AND review_id = ?`,
        [req.user.id, reviewId]
      );
      res.json({ message: "Like rimosso", liked: false });
    } else {
      // Aggiunge like
      await db.execute(
        `INSERT INTO review_votes (user_id, review_id, vote) VALUES (?, ?, 1)`,
        [req.user.id, reviewId]
      );
      res.json({ message: "Like aggiunto", liked: true });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Errore del server" });
  }
});

/* -------------------------
    AVVIO SERVER
--------------------------*/

app.listen(process.env.PORT, () =>
  console.log("Backend in ascolto sulla porta " + process.env.PORT)
);