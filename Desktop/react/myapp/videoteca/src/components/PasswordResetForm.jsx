import React, { useState } from 'react';

const PasswordResetForm = ({ onBack }) => {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleReset = (e) => {
    e.preventDefault();
    // Simula invio al backend
    console.log(`Reset per ${email}, nuova password: ${newPassword}`);
    setSubmitted(true);
  };

  return (
    <form
      onSubmit={handleReset}
      style={{
        backgroundColor: 'var(--secondary-color)',
        padding: '2rem',
        borderRadius: '12px',
        color: 'var(--text-light)',
        width: '300px',
        margin: '0 auto',
        boxShadow: '0 4px 10px rgba(0, 0, 0, 0.5)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}
    >
      {submitted ? (
        <p style={{ textAlign: 'center' }}>
          La tua password è stata aggiornata con successo!
        </p>
      ) : (
        <>
          <h3 style={{ marginBottom: '1rem' }}>Resetta la tua password</h3>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={inputStyle}
          />
          <input
            type="password"
            placeholder="Nuova password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            style={inputStyle}
          />
          <button
            type="submit"
            style={{
              backgroundColor: '#2873ad',
              color: 'white',
              fontWeight: 'bold',
              padding: '0.6rem',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              width: '100%'
            }}
          >
            Conferma
          </button>
        </>
      )}
      <button
        type="button"
        onClick={onBack}
        style={{
          background: 'transparent',
          border: 'none',
          color: 'white',
          textDecoration: 'underline',
          cursor: 'pointer',
          fontSize: '0.9rem',
          marginTop: '1rem'
        }}
      >
        🔙 Torna al login
      </button>
    </form>
  );
};

const inputStyle = {
  padding: '0.5rem',
  marginBottom: '1rem',
  borderRadius: '6px',
  border: '1px solid #ccc',
  width: '100%'
};

export default PasswordResetForm;

