

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/global.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const emailTrim = email.trim();

    // ✅ Controllo campi vuoti
    if (!emailTrim || !password) {
      setError("Compila tutti i campi");
      return;
    }

    // ✅ Controllo presenza della chiocciola
    if (!emailTrim.includes("@")) {
      setError("L'email deve contenere il simbolo '@'");
      return;
    }

    // ✅ Controllo formato email
    if (!EMAIL_REGEX.test(emailTrim)) {
      setError("Formato email non valido (es: nome@dominio.com)");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailTrim, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || data.message || "Credenziali non valide");
        return;
      }

      localStorage.setItem("token", data.token);
      setSuccess("Login effettuato!");

      setTimeout(() => { navigate("/home"); }, 600);
    } catch (err) {
      setError("Errore di connessione al server");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2 className="auth-title">Accedi</h2>

        {error && <p className="auth-error">{error}</p>}
        {success && <p className="auth-success">{success}</p>}

        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit">Accedi</button>
        </form>

        <div className="auth-links">
          <Link to="/forgot-password">Password dimenticata?</Link>
          <Link to="/register">Non hai un account? Registrati</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
