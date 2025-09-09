import React from 'react';

const MovieCard = ({ movie, onRent }) => {
  const isRented = movie.isRented;

  const handleMouseEnter = (e) => {
    if (!isRented) {
      e.currentTarget.style.transform = 'scale(1.03)';
    }
  };

  const handleMouseLeave = (e) => {
    if (!isRented) {
      e.currentTarget.style.transform = 'scale(1)';
    }
  };

  return (
    <div
      style={{
        backgroundColor: 'white',
        color: 'var(--text-dark)',
        border: '1px solid var(--primary-color)',
        borderRadius: '10px',
        padding: '1rem',
        boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transition: 'transform 0.3s ease',
        minHeight: '190px',
        width: '180px',
        fontSize: '1rem', // aumentato da 0.85rem
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <h4 style={{
        margin: '0 0 0.4rem 0',
        color: 'var(--primary-color)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.4rem',
        fontSize: '1.1rem' // aumentato da 1rem
      }}>
        🎬 {movie.title}
      </h4>
      <p style={{ margin: '0.2rem 0' }}><strong>Genere:</strong> {movie.genre}</p>
      <p style={{ margin: '0.2rem 0' }}><strong>Anno:</strong> {movie.year}</p>
      <button
        onClick={() => onRent(movie)}
        style={{
          marginTop: '0.6rem',
          backgroundColor: isRented ? 'gray' : 'red',
          color: 'white',
          border: 'none',
          padding: '0.5rem',
          borderRadius: '6px',
          cursor: isRented ? 'default' : 'pointer',
          fontWeight: 'bold',
          fontSize: '0.9rem'
        }}
        disabled={isRented}
      >
        {isRented ? 'Noleggiato' : 'Noleggia'}
      </button>
    </div>
  );
};

export default MovieCard;