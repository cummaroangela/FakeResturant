import React from 'react';

const ProfileModal = ({ rentedMovies, onReturn, onClose }) => {
  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, width: '100vw', height: '100vh',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        color: '#222',
        padding: '2rem',
        borderRadius: '12px',
        width: '90%',
        maxWidth: '500px',
        boxShadow: '0 0 12px rgba(0, 0, 0, 0.2)',
        position: 'relative'
      }}>
        <h2 style={{ marginBottom: '1rem', color: '#2D4275' }}>🎬 I tuoi film noleggiati</h2>

        {rentedMovies.length === 0 ? (
          <p>Non hai film noleggiati.</p>
        ) : (
          <ul style={{ paddingLeft: 0 }}>
            {rentedMovies.map((movie, index) => (
              <li key={index} style={{ marginBottom: '0.75rem', listStyle: 'none' }}>
                <strong>{movie.title}</strong> ({movie.year}) - {movie.genre}
                <button
                  onClick={() => onReturn(movie)}
                  style={{
                    marginLeft: '1rem',
                    padding: '0.3rem 0.8rem',
                    backgroundColor: '#4CAF50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}>
                  Restituisci
                </button>
              </li>
            ))}
          </ul>
        )}

        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '0.5rem',
            right: '0.5rem',
            background: 'transparent',
            border: 'none',
            fontSize: '1.5rem',
            cursor: 'pointer',
            color: '#888'
          }}>
          &times;
        </button>
      </div>
    </div>
  );
};

export default ProfileModal;