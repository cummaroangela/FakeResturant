import React from 'react';
import MovieCard from './MovieCard';

const MovieList = ({ movies, onRent }) => {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
        gap: '2rem', // distanza equilibrata tra le card
        padding: '1rem',
        justifyItems: 'center'
      }}
    >
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} onRent={onRent} />
      ))}
    </div>
  );
};

export default MovieList;

