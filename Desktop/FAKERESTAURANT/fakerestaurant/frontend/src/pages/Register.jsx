import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/global.css";

// ✅ Domini email accettati
const ALLOWED_DOMAINS = [
  "gmail.com",
  "hotmail.com",
  "alice.it",
  "studenti.unina.it",
];

// Regex base: testo@testo.testo (controlla anche presenza della chiocciola)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Register() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const nomeTrim = nome.trim();
    const emailTrim = email.trim();

    // ✅ Controllo campi vuoti
    if (!nomeTrim || !emailTrim || !password) {
      setError("Compila tutti i campi");
      return;
    }

    // ✅ Controllo presenza della chiocciola
    if (!emailTrim.includes("@")) {
      setError("L'email deve contenere il simbolo '@'");
      return;
    }

    // ✅ Controllo formato generale email
    if (!EMAIL_REGEX.test(emailTrim)) {
      setError("Formato email non valido (es: nome@dominio.com)");
      return;
    }

    // ✅ Controllo dominio email consentito
    const domain = emailTrim.split("@")[1].toLowerCase();
    if (!ALLOWED_DOMAINS.includes(domain)) {
      setError(
        "Email non valida. Domini accettati: gmail.com, hotmail.com, alice.it, studenti.unina.it"
      );
      return;
    }

    // ✅ Controllo lunghezza minima password
    if (password.length < 6) {
      setError("La password deve essere di almeno 6 caratteri");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: nomeTrim, email: emailTrim, password })
      });

      const data = await response.json();

      if (!response.ok) {
        // Il backend risponde con "Email già registrata" se duplicata
        setError(data.error || "Errore durante la registrazione");
        return;
      }

      setSuccess("Registrazione completata! Reindirizzamento al login...");

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (err) {
      setError("Errore di connessione al server");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2 className="auth-title">Registrazione</h2>

        {error && <p className="auth-error">{error}</p>}
        {success && <p className="auth-success">{success}</p>}

        <form onSubmit={handleRegister}>
          <input
            type="text"
            placeholder="Nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />

          <input
            type="text"
            placeholder="Email (gmail, hotmail, alice, studenti.unina)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit">Registrati</button>
        </form>

        <div className="auth-links">
          <Link to="/login">Hai già un account? Accedi</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;