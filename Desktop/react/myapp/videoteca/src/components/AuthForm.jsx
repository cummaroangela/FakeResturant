import React, { useState } from 'react';

function AuthForm({ type, onAuth, onPasswordReset }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nome, setNome] = useState('');
  const [cognome, setCognome] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const userData = {
      email,
      password,
      ...(type === 'register' && { nome, cognome })
    };
    onAuth(userData, type);
  };

  return (
    <form
      onSubmit={handleSubmit}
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
      {type === 'register' && (
        <>
          <input
            type="text"
            placeholder="Nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
            style={inputStyle}
          />
          <input
            type="text"
            placeholder="Cognome"
            value={cognome}
            onChange={(e) => setCognome(e.target.value)}
            required
            style={inputStyle}
          />
        </>
      )}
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
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        style={inputStyle}
      />

      {type === 'login' && (
        <div style={{ marginBottom: '1rem', textAlign: 'center', width: '100%' }}>
          <button
            type="button"
            onClick={onPasswordReset} // ✅ Usa la callback passata dai props
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary-color)',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontSize: '0.85rem',
              padding: 0
            }}
          >
            Password dimenticata?
          </button>
        </div>
      )}

      <button
        type="submit"
        style={{
          backgroundColor: '#2873ad',
          color: 'white',
          fontWeight: 'bold',
          padding: '0.6rem',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer'
        }}
      >
        {type === 'login' ? 'Accedi' : 'Registrati'}
      </button>
    </form>
  );
}

const inputStyle = {
  padding: '0.5rem',
  marginBottom: '1rem',
  borderRadius: '6px',
  border: '1px solid #ccc',
  width: '100%'
};

export default AuthForm;
