import React, { useState } from 'react';
import AuthForm from './AuthForm';
import PasswordResetForm from './PasswordResetForm';

function AuthPage({ onLoginSuccess }) {
  const [mode, setMode] = useState('login');
  const [showResetForm, setShowResetForm] = useState(false); // ✅ aggiunto per il form di recupero

  const handleAuth = (userData, type) => {
    if (type === 'register') {
      alert(`Registrazione completata!\nBenvenuto ${userData.nome} ${userData.cognome}`);
      onLoginSuccess(userData.email);
    } else {
      alert(`Accesso effettuato per: ${userData.email}`);
      onLoginSuccess(userData.email);
    }
  };

  return (
    <div
      style={{
        backgroundColor: '#053d69',
        minHeight: '100vh',
        paddingTop: '4rem',
        fontFamily: 'Arial',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}
    >
      {/* Logo */}
      <img 
        src="/logo.png" 
        alt="Logo Videoteca" 
        style={{ width: '180px', marginBottom: '2rem' }} 
      />

      {/* Pulsanti login/registrazione */}
      {!showResetForm && (
        <div style={{ marginBottom: '1.5rem' }}>
          <button
            onClick={() => setMode('login')}
            style={mode === 'login' ? loginBtnActive : btn}
          >
            Login
          </button>
          <button
            onClick={() => setMode('register')}
            style={mode === 'register' ? registerBtnActive : btn}
          >
            Registrati
          </button>
        </div>
      )}

      {/* Form login/registrazione o recupero password */}
      {!showResetForm ? (
        <AuthForm
          type={mode}
          onAuth={handleAuth}
          onPasswordReset={() => setShowResetForm(true)} // ✅ callback per mostrare il form di reset
        />
      ) : (
        <PasswordResetForm onBack={() => setShowResetForm(false)} /> // ✅ pulsante "Torna al login"
      )}
    </div>
  );
}

// Stile base pulsanti
const btn = {
  backgroundColor: 'var(--secondary-color)',
  color: 'black',
  border: 'none',
  padding: '0.5rem 1rem',
  margin: '0 0.5rem',
  cursor: 'pointer',
  borderRadius: '6px'
};

// Stile pulsante LOGIN attivo (rosso)
const loginBtnActive = {
  ...btn,
  backgroundColor: '#e61022',
  color: 'white',
  fontWeight: 'bold'
};

// Stile pulsante REGISTRATI attivo (blu)
const registerBtnActive = {
  ...btn,
  backgroundColor: 'var(--primary-color)',
  color: 'black',
  fontWeight: 'bold'
};

export default AuthPage;
