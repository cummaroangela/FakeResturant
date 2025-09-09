import React, { useState } from 'react';
import SearchBar from './components/SearchBar';
import MovieList from './components/MovieList';
import AuthPage from './components/AuthPage';
import ProfileModal from './components/ProfileModal';

function App() {
  const [userEmail, setUserEmail] = useState(null);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [rentedMovies, setRentedMovies] = useState([]);
  const [availableMovies, setAvailableMovies] = useState([
    { title: "Il Padrino", genre: "Crime", year: 1972 },
    { title: "Ritorno al futuro", genre: "Sci-Fi", year: 1985 },
    { title: "La vita è bella", genre: "Drama", year: 1997 },
  ]);
  const [showCart, setShowCart] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const handleRent = (movie) => {
    setCart([...cart, movie]);
    setAvailableMovies(availableMovies.filter(m => m !== movie));
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    alert(`Hai noleggiato ${cart.length} film.`);
    setRentedMovies([...rentedMovies, ...cart]);
    setCart([]);
    setShowCart(false);
  };

  const handleReturn = (movie) => {
    setRentedMovies(rentedMovies.filter(m => m !== movie));
    setAvailableMovies([...availableMovies, movie]);
  };

  if (!userEmail) {
    return <AuthPage onLoginSuccess={setUserEmail} />;
  }

  const filteredMovies = availableMovies.filter((movie) =>
    movie.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{
      backgroundColor: '#2D4275',
      minHeight: '100vh',
      color: 'var(--text-light)',
      padding: '2rem',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '2.2rem', color: 'var(--primary-color)' }}>
          Ciao, {userEmail.split('@')[0]}!
        </h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => setShowProfile(!showProfile)}
            style={{
              backgroundColor: '#00bcd4',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '0.5rem 1rem',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}>
            📂 Profilo
          </button>
          <button onClick={() => setUserEmail(null)}
            style={{
              backgroundColor: '#E61022',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '0.5rem 1rem',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}>
            🔓 Logout
          </button>
          <button onClick={() => setShowCart(true)}
            style={{
              backgroundColor: '#FFD700',
              color: '#2D4275',
              border: 'none',
              borderRadius: '6px',
              padding: '0.5rem 1rem',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}>
            🛒 Carrello ({cart.length})
          </button>
        </div>
      </div>

      <SearchBar search={search} setSearch={setSearch} />
      <MovieList movies={filteredMovies} onRent={handleRent} />

      {/* Carrello */}
      {showCart && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, width: '100vw', height: '100vh',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white', color: '#222', padding: '2rem', borderRadius: '12px',
            width: '90%', maxWidth: '400px', boxShadow: '0 0 12px rgba(0, 0, 0, 0.2)',
            position: 'relative'
          }}>
            <h3>🎥 Carrello</h3>
            <ul>
              {cart.map((movie, index) => (
                <li key={index}>{movie.title}</li>
              ))}
            </ul>
            <button onClick={handleCheckout}
              style={{
                marginTop: '1rem', backgroundColor: 'var(--primary-color)', color: 'white',
                border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer'
              }}>
              Checkout
            </button>
            <button onClick={() => setShowCart(false)}
              style={{
                position: 'absolute', top: '0.5rem', right: '0.5rem',
                background: 'transparent', border: 'none', fontSize: '1.5rem',
                cursor: 'pointer', color: '#888'
              }}>
              &times;
            </button>
          </div>
        </div>
      )}

      {/* Area personale */}
      {showProfile && (
  <ProfileModal
    rentedMovies={rentedMovies}
    onReturn={handleReturn}
    onClose={() => setShowProfile(false)}
  />
)}
     
    </div>
  );
}

export default App;

