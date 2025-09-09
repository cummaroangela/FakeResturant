/*import React from 'react';

function SearchBar({ search, setSearch }) {
  return (
    <input
      type="text"
      placeholder=" Cerca film per titolo..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      style={{
        padding: '1rem',
        width: '100%',
        margin: '1rem auto',
        minWidth: '180px',
        display: 'block',
        borderRadius: '12px',
        border: '2px solid var(--primary-color)',
        fontSize: '1.2rem',
        flex: 1,
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
      }}
    />

    
  );
}

export default SearhBar;*/


import React, { useState } from 'react';
import axios from 'axios';

function SearchBar({ onSearchResults }) {
  const [input, setInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleChange = async (e) => {
    const value = e.target.value;
    setInput(value);

    if (value.trim() === '') {
      onSearchResults([]); // svuota i risultati se input vuoto
      return;
    }

    setIsSearching(true);
    try {
      const response = await axios.post('http://localhost:8080/film/search', {
        search: value.trim()
      });

      if (response.data && response.data.films) {
        onSearchResults(response.data.films);
      } else {
        onSearchResults([]);
      }
    } catch (error) {
      console.error('Errore nella ricerca:', error);
      onSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <input
        type="text"
        placeholder="Cerca per titolo, genere o regista..."
        value={input}
        onChange={handleChange}
        style={{
          flex: 1,
          padding: '0.6rem 1rem',
          borderRadius: '8px',
          border: '1px solid #ccc',
          fontSize: '1rem',
          width: '100%',
        }}
      />
      {isSearching && (
        <span
          style={{
            position: 'absolute',
            right: '10px',
            top: '50%',
            transform: 'translateY(-50%)',
            fontSize: '0.9rem',
            color: '#666',
          }}
        >
          🔍
        </span>
      )}
    </div>
  );
}

export default SearchBar;
